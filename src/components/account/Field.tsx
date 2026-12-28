"use client";

import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { useState, type InputHTMLAttributes } from "react";
import { EyeIcon, EyeOffIcon } from "../ui/Icons";

/**
 * A form field with a small-caps label. `line` (the default) is underlined, and a gold rule
 * draws along it on focus; `box` is a square, bordered field for codes. A password field has an eye
 * at its end that shows or hides what was typed.
 */
export function Field({
  label, error, className, hint, variant = "line", ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | null; hint?: string; variant?: "line" | "box" }) {
  const id = input.id ?? input.name;
  const secret = input.type === "password";
  const [shown, setShown] = useState(false);
  return (
    <label htmlFor={id} className={clsx("group/field block", className)}>
      <span className={clsx("field-label transition-colors duration-500 group-focus-within/field:text-ink", error && "!text-danger")}>{label}</span>
      <span className={clsx("relative block", variant === "box" && "mt-2.5")}>
        <input
          id={id}
          {...input}
          type={secret && shown ? "text" : input.type}
          aria-invalid={!!error}
          className={clsx("peer", variant === "box" ? "field-box" : "field", error && "!border-danger", secret && "pr-11 [&::-ms-reveal]:hidden")}
        />
        {secret && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            aria-controls={id}
            className="absolute right-0 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-muted transition-colors duration-300 hover:text-ink focus-visible:text-ink"
          >
            {shown ? <EyeOffIcon size={19} /> : <EyeIcon size={19} />}
          </button>
        )}
        {variant === "line" && (
          <span
            aria-hidden
            className={clsx(
              "pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-[var(--ease-curtain)] peer-focus:scale-x-100",
              error ? "bg-danger" : "bg-gold",
            )}
          />
        )}
      </span>
      {hint && !error && <span className="mt-2 block text-[0.78rem] text-muted">{hint}</span>}
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-2 flex items-center gap-2 text-[0.78rem] text-danger" role="alert"
          >
            <span aria-hidden className="h-1 w-1 shrink-0 rotate-45 bg-danger" />
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

/** A quiet notice for form-level errors and confirmations: a square ground with a rule at its edge. */
export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      role={tone === "error" ? "alert" : "status"}
      className={clsx(
        "border-l-2 px-4 py-3 text-[0.88rem] leading-relaxed",
        tone === "error" && "border-danger bg-[#f8ece8] text-danger",
        tone === "success" && "border-success bg-[#eef2ec] text-success",
        tone === "info" && "border-gold bg-gold-pale/55 text-ink-soft",
      )}
    >
      {children}
    </motion.div>
  );
}

export function Spinner() {
  return <span className="h-3.5 w-3.5 animate-spin rounded-full border border-current/30 border-t-current" aria-hidden />;
}

/** Validates an avatar file: JPG, PNG or WebP under 2 MB. Resolves to a data URL. */
export function readAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return reject(new Error("Choose a JPG, PNG or WebP image."));
    if (file.size >= 2 * 1024 * 1024) return reject(new Error("The photo must be under 2 MB."));
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read that file."));
    r.readAsDataURL(file);
  });
}
