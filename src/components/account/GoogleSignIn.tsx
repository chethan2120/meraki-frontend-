"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { GOOGLE_REDIRECT_FLAG, googleClientId, googleMode, googleReturnError, signInWithGoogle, signInWithGoogleIdToken, type Account, type GoogleMode } from "@/lib/api";
import { loginPathKeepingNext } from "@/lib/pendingCheckout";
import { GoogleIcon } from "../ui/Icons";
import { Notice, Spinner } from "./Field";

/* Google Identity Services, the part this page uses. */
interface GoogleId {
  initialize(options: Record<string, unknown>): void;
  renderButton(parent: HTMLElement, options: Record<string, unknown>): void;
  cancel(): void;
}
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

let gisLoad: Promise<GoogleId> | null = null;

/** Loads Google's sign-in script once, only on the pages that show the button. */
function loadGoogleId(): Promise<GoogleId> {
  gisLoad ??= new Promise<GoogleId>((resolve, reject) => {
    const ready = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error("Google sign-in could not start.")));
    if (window.google?.accounts?.id) return ready();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = ready;
    s.onerror = () => {
      gisLoad = null;
      reject(new Error("Google sign-in could not load. Check your connection, or use email and password."));
    };
    document.head.appendChild(s);
  });
  return gisLoad;
}

/** A one-time random value: Google gets its SHA-256, Supabase the value itself, and checks they match. */
async function makeNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)));
  return { raw, hashed: Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("") };
}

/**
 * Google above the email form, on the sign-in and create-account tabs. With the client ID set it is
 * Google's own button; otherwise the site's button sends the visitor to Google through Supabase.
 * Nothing shows when Google isn't switched on, so no button ever does nothing. `rule` (the "or … with
 * email" line) shows only with the button.
 */
export function GoogleSignIn({ context, rule, onSignedIn }: { context: "signin" | "signup"; rule: ReactNode; onSignedIn: (a: Account) => void }) {
  const [mode, setMode] = useState<GoogleMode | "checking">("checking");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const done = useRef(onSignedIn);
  useEffect(() => { done.current = onSignedIn; }, [onSignedIn]);

  // back from Google without signing in (cancelled, or refused): say why, then tidy the address
  useEffect(() => {
    const e = googleReturnError();
    if (!e) return;
    setError(e);
    sessionStorage.removeItem(GOOGLE_REDIRECT_FLAG);
    history.replaceState(null, "", loginPathKeepingNext());
  }, []);

  useEffect(() => {
    let alive = true;
    void googleMode().then((m) => alive && setMode(m));
    return () => { alive = false; };
  }, []);

  // Google's button: drawn into `holder` at the column's width (Google allows 200–400 px)
  useEffect(() => {
    if (mode !== "button") return;
    let alive = true;
    (async () => {
      try {
        const [gid, nonce] = await Promise.all([loadGoogleId(), makeNonce()]);
        const el = holder.current;
        if (!alive || !el) return;
        gid.initialize({
          client_id: googleClientId(),
          nonce: nonce.hashed,
          context,
          ux_mode: "popup",
          itp_support: true,
          use_fedcm_for_prompt: true,
          callback: async (r: { credential?: string }) => {
            if (!r.credential) return setError("Google sign-in didn't finish. Please try again.");
            setBusy(true);
            setError(null);
            try {
              done.current(await signInWithGoogleIdToken(r.credential, nonce.raw));
            } catch (x) {
              setError((x as Error).message);
              setBusy(false);
            }
          },
        });
        el.replaceChildren();
        gid.renderButton(el, {
          type: "standard",
          theme: "filled_black",
          size: "large",
          shape: "rectangular",
          text: context === "signup" ? "signup_with" : "continue_with",
          logo_alignment: "left",
          width: Math.round(Math.min(400, Math.max(200, el.getBoundingClientRect().width))),
        });
        setDrawn(true);
      } catch (x) {
        if (alive) setError((x as Error).message);
      }
    })();
    return () => { alive = false; };
  }, [mode, context]);

  const redirect = async () => {
    setBusy(true);
    setError(null);
    try {
      sessionStorage.setItem(GOOGLE_REDIRECT_FLAG, "1");
      await signInWithGoogle(window.location.origin + loginPathKeepingNext());
    } catch (x) {
      sessionStorage.removeItem(GOOGLE_REDIRECT_FLAG);
      setError((x as Error).message);
      setBusy(false);
    }
  };

  if (mode === "checking") return <div aria-hidden className="h-[46px] animate-pulse bg-champagne/70" />;
  if (mode === "off") {
    // a note for whoever runs the site locally; visitors see the email form only
    return process.env.NODE_ENV === "production" ? null : (
      <p className="border border-dashed border-line-strong px-4 py-3 text-xs text-muted">
        Google sign-in is hidden: Google isn&apos;t switched on in Supabase yet (README → Google sign-in).
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {mode === "button" ? (
          <div className="relative flex min-h-[46px] items-center justify-center border border-line-strong bg-paper p-[3px]">
            <div ref={holder} className={clsx("flex w-full max-w-[400px] justify-center transition-opacity duration-500", (!drawn || busy) && "opacity-0")} />
            {!drawn && !error && <span aria-hidden className="absolute inset-[3px] animate-pulse bg-champagne/70" />}
            <AnimatePresence>
              {busy && (
                <motion.span
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  role="status"
                  className="absolute inset-0 flex items-center justify-center gap-3 bg-paper text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-ink"
                >
                  <Spinner /> Signing you in
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <button type="button" onClick={redirect} disabled={busy} className="btn btn-outline w-full !tracking-[0.18em]">
            {busy ? <><Spinner /> Opening Google</> : <><GoogleIcon size={18} /> {context === "signup" ? "Sign up with Google" : "Continue with Google"}</>}
          </button>
        )}
        <AnimatePresence>{error && <Notice tone="error">{error}</Notice>}</AnimatePresence>
      </div>
      {rule}
    </div>
  );
}
