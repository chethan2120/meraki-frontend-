"use client";

import { sizeText, type AdminSize } from "@/lib/admin";
import { CloseIcon, PlusIcon } from "../ui/Icons";
import { Input } from "./ui";

export const byMl = (sizes: AdminSize[]) => !sizes.some((s) => s.size_tier || s.flower_count);

/** What is wrong with a product's sizes or stock, in words for the admin, or null. */
export function sizesProblem(sizes: AdminSize[], stock: string): string | null {
  const ml = byMl(sizes);
  const mls = sizes.map((s) => s.ml).filter(Boolean);
  if (ml && sizes.some((s) => !(s.ml && s.ml > 0))) return "Every size needs its ml.";
  if (ml && new Set(mls).size !== mls.length) return "Two sizes have the same ml. Change one of them.";
  if (sizes.some((s) => !(s.price > 0))) return "Every size needs a price above ₹0.";
  if (stock.trim() === "" || !(Number(stock) >= 0)) return "Stock must be 0 or more.";
  return null;
}

/** Checkout charges a new price at once, so a big jump is asked about before it is saved. True: go on. */
export function confirmJumps(name: string, before: AdminSize[], after: AdminSize[], unit: string): boolean {
  const jumps = after.filter((s) => {
    const was = before.find((o) => o.ml === s.ml && o.size_tier === s.size_tier && o.flower_count === s.flower_count)?.price ?? 0;
    return was > 0 && (s.price > was * 2.5 || s.price < was * 0.5);
  });
  return !jumps.length || window.confirm(
    `Please check: ${name} ${jumps.map((s) => `${sizeText(s, unit)} at ₹${s.price.toLocaleString("en-IN")}`).join(", ")}. This is a big change from the current price. Save it?`,
  );
}

/** Sizes with their prices. `fixed`: a minis pack is one size, so only its price changes. */
export function SizesEditor({ sizes, onChange, unit, fixed }: { sizes: AdminSize[]; onChange: (s: AdminSize[]) => void; unit: string; fixed?: boolean }) {
  const ml = byMl(sizes) && !fixed;
  const set = (i: number, patch: Partial<AdminSize>) => onChange(sizes.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 pb-2 text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-muted">
        <span>Size</span><span>Price (₹)</span><span className="w-9" />
      </div>
      <ul className="space-y-2">
        {sizes.map((s, i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-3">
            {ml ? (
              <span className="flex items-center gap-2">
                <Input aria-label="Size" type="number" inputMode="numeric" min={1} step={1} value={s.ml ?? ""} onChange={(e) => set(i, { ml: e.target.value === "" ? null : Number(e.target.value) })} />
                <span className="text-[0.85rem] text-muted">{unit}</span>
              </span>
            ) : (
              <span className="text-[0.95rem] text-ink">{sizeText(s, unit)}{fixed ? " each" : ""}</span>
            )}
            <Input aria-label={`Price of ${sizeText(s, unit)}`} type="number" inputMode="numeric" min={1} step={1} value={s.price || ""} onChange={(e) => set(i, { price: Number(e.target.value) })} />
            <button
              type="button"
              aria-label={`Remove ${sizeText(s, unit)}`}
              disabled={sizes.length === 1 || !ml}
              onClick={() => onChange(sizes.filter((_, j) => j !== i))}
              className="grid h-9 w-9 place-items-center text-muted transition-colors hover:text-danger disabled:invisible"
            >
              <CloseIcon size={16} />
            </button>
          </li>
        ))}
      </ul>
      {ml && (
        <button type="button" onClick={() => onChange([...sizes, { ml: null, size_tier: null, flower_count: null, price: 0 }])} className="mt-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-gold-deep hover:text-ink">
          <PlusIcon size={14} /> Add a size
        </button>
      )}
    </div>
  );
}
