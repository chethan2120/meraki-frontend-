import type { ReactNode } from "react";
import clsx from "clsx";
import { BACKEND_LIVE } from "@/lib/api";

/**
 * A dashed "Preview" note, shown only while the store's backend is not connected (BACKEND_LIVE in
 * src/lib/api.ts), so nobody takes a simulated order, payment or message for a real one.
 */
export function PreviewNote({ children, className }: { children: ReactNode; className?: string }) {
  if (BACKEND_LIVE) return null;
  return (
    <p className={clsx("flex items-start gap-3 border border-dashed border-gold-light bg-porcelain px-4 py-3.5 text-[0.8rem] leading-relaxed text-ink-soft", className)}>
      <span className="tag shrink-0 !bg-gold-pale !py-1 !text-gold-deep">Preview</span>
      <span>{children}</span>
    </p>
  );
}
