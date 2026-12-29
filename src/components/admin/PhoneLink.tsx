"use client";

import { useState } from "react";
import clsx from "clsx";
import { Sheet } from "./Sheet";

/** An Indian mobile number as its 10 digits, or everything that was typed when it is not one. */
export const phoneDigits = (raw: string | null | undefined) => {
  const d = (raw ?? "").replace(/\D/g, "");
  return d.length > 10 && /^(?:0|91|091|0091)$/.test(d.slice(0, -10)) ? d.slice(-10) : d;
};
const international = (d: string) => (d.length === 10 ? `+91${d}` : `+${d}`);
const pretty = (d: string) => (d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : `+${d}`);

/** A customer's phone number. A tap asks first; "Call now" opens the phone's dial pad with the number in it. */
export function PhoneLink({ phone, name, className, children }: { phone: string | null | undefined; name?: string | null; className?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const d = phoneDigits(phone);
  if (d.length < 6) return phone ? <span className={className}>{phone}</span> : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(international(d));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => { setCopied(false); setOpen(true); }} className={clsx(className ?? "ulink text-ink", "tabular-nums")}>
        {children ?? pretty(d)}
      </button>
      {open && (
        <Sheet title={`Call ${name?.trim() || "this customer"}?`} onClose={() => setOpen(false)}>
          <p className="mt-4 font-display text-[1.7rem] tabular-nums">{pretty(d)}</p>
          <div className="mt-7 grid gap-3">
            <a href={`tel:${international(d)}`} onClick={() => setOpen(false)} className="btn btn-primary w-full">Call now</a>
            <div className="grid grid-cols-2 gap-3">
              <a href={`https://wa.me/${international(d).slice(1)}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm !px-2">WhatsApp</a>
              <button type="button" onClick={copy} className="btn btn-outline btn-sm !px-2">{copied ? "Copied" : "Copy number"}</button>
            </div>
          </div>
        </Sheet>
      )}
    </>
  );
}
