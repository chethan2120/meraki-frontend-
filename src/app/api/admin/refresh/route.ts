import { revalidateTag } from "next/cache";
import { STORE_TAG } from "@/lib/api";

/**
 * The admin portal calls this after a save, so the website shows the change at once instead of within a minute.
 * Only an admin may: the caller's sign-in token is checked by the store database (public.is_admin()).
 */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!url || !key || !token) return Response.json({ ok: false }, { status: 401 });

  const res = await fetch(`${url}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
  }).catch(() => null);
  const isAdmin = res?.ok ? ((await res.json().catch(() => false)) as unknown) === true : false;
  if (!isAdmin) return Response.json({ ok: false }, { status: 403 });

  revalidateTag(STORE_TAG);
  return Response.json({ ok: true });
}
