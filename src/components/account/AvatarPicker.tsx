"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { readAvatar } from "./Field";

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "M";
}

/**
 * Profile photo with upload, change and remove. JPG, PNG or WebP under 2 MB.
 * `stack` sets the controls under the portrait instead of beside it.
 */
export function AvatarPicker({
  value, name, onChange, size = 88, label = "Profile photo", hint = "JPG, PNG or WebP, under 2 MB.", layout = "row",
}: {
  value: string | null; name: string; onChange: (v: string | null) => void; size?: number; label?: string; hint?: string;
  layout?: "row" | "stack";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const pick = async (f?: File) => {
    if (!f) return;
    try {
      setError(null);
      onChange(await readAvatar(f));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      if (input.current) input.current.value = "";
    }
  };

  const stack = layout === "stack";

  return (
    <div className={clsx("flex gap-6", stack ? "flex-col items-start" : "items-center")}>
      <Avatar src={value} name={name} size={size} framed />
      <div className="min-w-0">
        <p className="field-label">{label}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" onClick={() => input.current?.click()} className="link-lux !pb-1">
            {value ? "Change photo" : "Upload photo"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => { onChange(null); setError(null); }}
              className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-muted transition-colors hover:text-danger"
            >
              Remove
            </button>
          )}
        </div>
        <p className={clsx("mt-2.5 max-w-[22rem] text-[0.78rem] leading-relaxed", error ? "text-danger" : "text-muted")} role={error ? "alert" : undefined}>{error ?? hint}</p>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pick(e.target.files?.[0])} aria-label={label} />
      </div>
    </div>
  );
}

/** A round portrait, or the member's initials set in the italic serif. `framed` adds a gold hairline halo. */
export function Avatar({ src, name, size = 56, className, framed }: { src: string | null; name: string; size?: number; className?: string; framed?: boolean }) {
  return (
    <div className={clsx("relative shrink-0", className)} style={{ width: size, height: size }}>
      {framed && <span aria-hidden className="pointer-events-none absolute -inset-[7px] rounded-full border border-gold-light/80" />}
      <div className="relative h-full w-full overflow-hidden rounded-full bg-[linear-gradient(140deg,#efe4cd,#f8f4ee_70%)] ring-1 ring-gold-light/70">
        <AnimatePresence mode="wait">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <motion.img key={src.slice(-24)} src={src} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} />
          ) : (
            <motion.span
              key="initials"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid h-full w-full place-items-center font-display italic text-gold-deep"
              style={{ fontSize: size * 0.4 }}
            >
              {initials(name)}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
