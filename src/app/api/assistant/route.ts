import Anthropic from "@anthropic-ai/sdk";
import { NextResponse, type NextRequest } from "next/server";
import { getProducts, getShippingSettings } from "@/lib/api";
import { buildSystemPrompt, productsInReply } from "@/lib/assistant/prompt";

/**
 * Optional AI answers for the chat assistant.
 *
 * Off unless the server has both ASSISTANT_AI_ENABLED=true and ANTHROPIC_API_KEY (see .env.example).
 * The key is read here, on the server, and never reaches the browser. The chat calls this route only
 * for typed questions its script cannot answer; when the route is off or fails, the chat gives the
 * scripted "I don't have an answer for that" reply instead.
 *
 * GET  -> { enabled }
 * POST { message, history? } -> { enabled: true, reply, products } | 503 { enabled: false } | an error
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_MODEL = "claude-opus-5-5";
/** Models that take the server-side refusal fallback (fallbacks: "default"). */
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1"]);
/** Models that take output_config.effort. */
const EFFORT_MODELS = /^claude-(opus-(4-[5-9]|5)|sonnet-(4-6|5)|haiku-5|fable-5|mythos-5)/;

const MAX_BODY_BYTES = 16_000;
const MAX_MESSAGE_CHARS = 500;
const MAX_HISTORY_TURNS = 8;
const MAX_TURN_CHARS = 800;
const MAX_REPLY_CHARS = 900;

function config() {
  const on = /^(1|true|on|yes)$/i.test(process.env.ASSISTANT_AI_ENABLED?.trim() ?? "");
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!on || !key) return null;
  return { key, model: process.env.ASSISTANT_AI_MODEL?.trim() || DEFAULT_MODEL };
}

const json = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/* ---------- best-effort rate limit, per server instance ---------- */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const PER_IP_MINUTE = 8;
const PER_IP_HOUR = 40;
const ALL_MINUTE = 120;
const hits = new Map<string, number[]>();
let allHits: number[] = [];

function limited(ip: string, now = Date.now()): boolean {
  allHits = allHits.filter((t) => now - t < MINUTE);
  const mine = (hits.get(ip) ?? []).filter((t) => now - t < HOUR);
  const lastMinute = mine.filter((t) => now - t < MINUTE).length;
  if (allHits.length >= ALL_MINUTE || lastMinute >= PER_IP_MINUTE || mine.length >= PER_IP_HOUR) {
    hits.set(ip, mine);
    return true;
  }
  mine.push(now);
  allHits.push(now);
  hits.delete(ip);
  hits.set(ip, mine); // re-inserted, so the map stays ordered oldest first
  if (hits.size > 5_000) for (const k of hits.keys()) { hits.delete(k); if (hits.size <= 4_000) break; }
  return false;
}

const clientIp = (req: NextRequest) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || "local";

/** Browsers send Origin on every POST; refuse ones from other sites. */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

/* ---------- input ---------- */

type Turn = { role: "user" | "assistant"; content: string };

function readBody(raw: string): { message: string; history: Turn[] } | null {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!body || typeof body !== "object") return null;
  const { message, history } = body as { message?: unknown; history?: unknown };
  if (typeof message !== "string") return null;
  const text = message.replace(/\s+/g, " ").trim();
  if (!text || text.length > MAX_MESSAGE_CHARS) return null;

  const turns: Turn[] = [];
  if (Array.isArray(history)) {
    for (const h of history.slice(-MAX_HISTORY_TURNS)) {
      if (!h || typeof h !== "object") continue;
      const { role, text: t } = h as { role?: unknown; text?: unknown };
      if ((role !== "user" && role !== "assistant") || typeof t !== "string") continue;
      const clean = t.replace(/\s+/g, " ").trim().slice(0, MAX_TURN_CHARS);
      if (clean) turns.push({ role, content: clean });
    }
  }
  while (turns.length && turns[0].role !== "user") turns.shift(); // the conversation must open with the customer
  return { message: text, history: turns };
}

/** Plain text only: the chat shows replies as text, and the catalogue cards carry the prices. */
const tidy = (s: string) =>
  s.replace(/\*\*|__|`|^#+\s*/gm, "").replace(/^\s*[-*•]\s+/gm, "").replace(/\n{2,}/g, "\n").trim().slice(0, MAX_REPLY_CHARS);

/* ---------- handlers ---------- */

export async function GET() {
  return json({ enabled: !!config() });
}

export async function POST(req: NextRequest) {
  const cfg = config();
  if (!cfg) return json({ enabled: false }, 503);
  if (!sameOrigin(req)) return json({ enabled: true, error: "forbidden" }, 403);

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return json({ enabled: true, error: "too_large" }, 413);
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return json({ enabled: true, error: "too_large" }, 413);
  const input = readBody(raw);
  if (!input) return json({ enabled: true, error: "bad_request" }, 400);

  if (limited(clientIp(req))) return json({ enabled: true, error: "rate_limited" }, 429);

  const products = await getProducts();
  const system = buildSystemPrompt(products, getShippingSettings());
  const client = new Anthropic({ apiKey: cfg.key, maxRetries: 1, timeout: 25_000 });

  const params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming = {
    model: cfg.model,
    // Short replies; the cap also bounds what one public request can cost.
    max_tokens: 2048,
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [...input.history, { role: "user", content: input.message }],
  };
  if (EFFORT_MODELS.test(cfg.model)) params.output_config = { effort: "low" };
  if (FALLBACK_MODELS.has(cfg.model)) {
    // If the model declines, the API re-runs the request on Anthropic's recommended fallback model.
    params.betas = ["server-side-fallback-2026-07-01"];
    params.fallbacks = "default";
  }

  try {
    const response = await client.beta.messages.create(params);
    if (response.stop_reason === "refusal") return json({ enabled: true, error: "declined" }, 502);
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("").trim();
    if (!text || (response.stop_reason !== "end_turn" && response.stop_reason !== "stop_sequence"))
      return json({ enabled: true, error: "no_reply" }, 502);
    const reply = tidy(text);
    return json({ enabled: true, reply, products: productsInReply(products, reply) });
  } catch (err) {
    // Log the kind of failure only: never the customer's words or the key.
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      console.error("[assistant] The API key was refused. Check ANTHROPIC_API_KEY.");
      return json({ enabled: true, error: "config" }, 502);
    }
    if (err instanceof Anthropic.NotFoundError) {
      console.error(`[assistant] Model "${cfg.model}" was not found. Check ASSISTANT_AI_MODEL.`);
      return json({ enabled: true, error: "config" }, 502);
    }
    if (err instanceof Anthropic.RateLimitError) {
      console.error("[assistant] Rate or spend limit reached on the API account.");
      return json({ enabled: true, error: "busy" }, 429);
    }
    if (err instanceof Anthropic.APIConnectionError) {
      console.error("[assistant] Could not reach the API.");
      return json({ enabled: true, error: "network" }, 502);
    }
    if (err instanceof Anthropic.APIError) {
      console.error(`[assistant] API error ${err.status ?? ""} ${err.type ?? ""}`.trim());
      return json({ enabled: true, error: "upstream" }, 502);
    }
    console.error("[assistant] Unexpected error.");
    return json({ enabled: true, error: "unexpected" }, 500);
  }
}
