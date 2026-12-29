"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { requestResetCode, updatePassword, verifyResetCode } from "@/lib/api";
import { signInAfterReset } from "@/lib/pendingCheckout";
import { SplitText } from "../motion/SplitText";
import { Reveal } from "../motion/Reveal";
import { Eyebrow } from "../ui/SectionHeading";
import { ArrowLeft, ArrowRight, CheckIcon } from "../ui/Icons";
import { Field, Notice, Spinner } from "./Field";
import { AuthShell, PreviewNote, emailOk } from "./AuthView";

const ease = [0.22, 1, 0.36, 1] as const;
type Step = "email" | "code" | "password" | "done";
const STEPS: { key: Step; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "code", label: "Code" },
  { key: "password", label: "New password" },
];

/** The mail server sends one code a minute to an address, and says nothing when asked sooner, so the button waits. */
const RESEND_WAIT_S = 60;

export function ForgotPasswordView() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [wait, setWait] = useState(0);
  // the page is prerendered without its `?next=`, so the way back is read once it is open
  const [signInLink, setSignInLink] = useState("/account/login");
  useEffect(() => setSignInLink(signInAfterReset()), []);
  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) return setError("Please enter a valid email address.");
    setError(null);
    setBusy(true);
    try {
      await requestResetCode(email);
    } catch (x) {
      setBusy(false);
      return setError((x as Error).message);
    }
    setBusy(false);
    setWait(RESEND_WAIT_S);
    setStep("code");
  };

  const resend = async () => {
    setResent(false);
    setError(null);
    setWait(RESEND_WAIT_S);
    try {
      await requestResetCode(email);
      setResent(true);
    } catch (x) {
      setError((x as Error).message);
    }
  };

  const checkCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await verifyResetCode(code.trim());
      setStep("password");
    } catch (x) {
      setError((x as Error).message);
    }
    setBusy(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return setError("Password must be at least 6 characters.");
    if (pw !== pw2) return setError("The two passwords do not match.");
    setError(null);
    setBusy(true);
    try {
      await updatePassword(email, pw); // with the store's backend this also signs out, so the new password is used next
    } catch (x) {
      setBusy(false);
      return setError((x as Error).message);
    }
    setBusy(false);
    setStep("done");
  };

  const idx = step === "done" ? 3 : STEPS.findIndex((s) => s.key === step);

  return (
    <AuthShell
      image="/images/editorial/midnight-saffron.webp"
      wide="/images/page-hero/midnight-saffron-mid.webp"
      alt="A bottle of Midnight Saffron on dark driftwood among blue flowers, under a night sky"
      plate="Meraki Blends"
    >
      <div className="mx-auto w-full max-w-[620px] lg:mx-0">
        <Reveal><Eyebrow>My account</Eyebrow></Reveal>
        <SplitText as="h1" immediate delay={0.1} text="Forgot *password*" className="display t-1 mt-7" />

        {/* progress: three cells under a hairline; each fills as it is reached */}
        <Reveal delay={0.25}>
          <ol className="mt-12 grid grid-cols-3 border-t border-line" aria-label="Progress">
            {STEPS.map((s, i) => {
              const done = i < idx;
              const current = i === idx;
              return (
                <li key={s.key} className="relative pr-3 pt-4" aria-current={current ? "step" : undefined}>
                  <motion.span
                    aria-hidden
                    className={clsx("absolute -top-px left-0 h-[2px] origin-left", done ? "bg-ink" : "bg-gold")}
                    initial={false}
                    animate={{ width: done || current ? "100%" : "0%" }}
                    transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
                  />
                  <span className="flex items-center gap-2.5">
                    <span className={clsx("numeral grid h-6 min-w-6 place-items-center text-[1.05rem] leading-none", !done && !current && "!text-faint")}>
                      {done ? <CheckIcon size={15} className="text-gold-deep" /> : `0${i + 1}`}
                    </span>
                    <span className={clsx("text-[0.6rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-500 sm:text-[0.64rem]", done || current ? "text-ink" : "text-faint")}>
                      {s.label}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </Reveal>

        <div className="mt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.55, ease }}
            >
              {step === "email" && (
                <form onSubmit={sendCode} noValidate className="space-y-8">
                  <p className="lead">Enter your account email. We&apos;ll send a one-time code (same style as sign-up). Use a registered address — we won&apos;t reveal whether it exists.</p>
                  <Field label="Email" name="reset-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
                  <button type="submit" disabled={busy} className="btn btn-primary w-full sm:w-auto">{busy ? <><Spinner /> Sending</> : <>Send reset code <ArrowRight size={15} /></>}</button>
                </form>
              )}

              {step === "code" && (
                <form onSubmit={checkCode} noValidate className="space-y-8">
                  <p className="lead">Code sent to <span className="text-ink [overflow-wrap:anywhere]">{email}</span>. Enter it below, then you&apos;ll set a new password.</p>
                  <Field
                    variant="box"
                    label="Code (6 or 8 digits)"
                    name="reset-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={8}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    error={error}
                    className="max-w-sm [&_input]:py-3.5 [&_input]:font-display [&_input]:text-[2.1rem] [&_input]:tracking-[0.42em]"
                  />
                  <PreviewNote />
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={busy || !code} className="btn btn-primary">{busy ? <><Spinner /> Checking</> : "Continue"}</button>
                    <button type="button" onClick={() => { setStep("email"); setCode(""); setError(null); setResent(false); }} className="btn btn-outline"><ArrowLeft size={14} /> Back</button>
                    <button type="button" onClick={resend} disabled={wait > 0} className="px-3 text-[0.66rem] font-semibold uppercase tabular-nums tracking-[0.24em] text-gold-deep underline-offset-[6px] enabled:hover:underline disabled:text-muted">{wait > 0 ? `Resend in ${wait} s` : "Resend code"}</button>
                  </div>
                  <AnimatePresence>{resent && <Notice tone="success">A new code is on its way to {email}.</Notice>}</AnimatePresence>
                </form>
              )}

              {step === "password" && (
                <form onSubmit={save} noValidate className="space-y-8">
                  <Field label="New password" name="new-password" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} hint="At least 6 characters." />
                  <Field label="Confirm new password" name="confirm-password" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
                  <AnimatePresence>{error && <Notice tone="error">{error}</Notice>}</AnimatePresence>
                  <button type="submit" disabled={busy} className="btn btn-primary w-full sm:w-auto">{busy ? <><Spinner /> Updating</> : "Update password"}</button>
                </form>
              )}

              {step === "done" && (
                <div className="relative border border-line bg-porcelain px-7 pb-10 pt-12 text-center sm:px-12">
                  <span aria-hidden className="stripes absolute inset-x-0 top-0 block h-[6px] [--stripe:4px]" />
                  <motion.span
                    initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 18 }}
                    className="mx-auto mb-6 grid h-14 w-14 place-items-center border border-gold bg-paper text-gold-deep"
                  >
                    <CheckIcon size={24} />
                  </motion.span>
                  <h2 className="display t-3">Password updated</h2>
                  <p className="mt-3 text-ink-soft">Sign in with your new password.</p>
                  <Link href={signInLink} className="btn btn-primary mt-8">Back to sign in <ArrowRight size={15} /></Link>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {step !== "done" && (
          <div className="mt-16 border-t border-line pt-8">
            <Link href={signInLink} className="link-lux"><ArrowLeft size={14} /> Back to sign in</Link>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
