"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";
import { AUTO_DISPATCH_DAYS, countAwaitingCourier, getShipping, saveShipping, type AdminShipping } from "@/lib/admin";
import { ErrorNote, Input, Loading, PageHead, Toggle, useFlash, useLoad } from "@/components/admin/ui";
import { Spinner } from "@/components/account/Field";

const DISPATCH = [
  {
    auto: true,
    title: "Automatic",
    help: "Shiprocket dispatches every order by itself. You don't press anything.",
    steps: ["Customer pays", "Order goes to Shiprocket", "Courier, label and pickup are booked", "You pack it and hand it over"],
  },
  {
    auto: false,
    title: "Manual",
    help: "Orders reach Shiprocket but wait there until you say go.",
    steps: ["Customer pays", "Order goes to Shiprocket", "You press “Book courier” in Orders", "You pack it and hand it over"],
  },
];

const orders = (n: number) => `${n} ${n === 1 ? "order" : "orders"}`;

/** Automatic or manual dispatch, each with the steps an order goes through; the step that differs is marked. */
function DispatchChoice({ auto, onChange }: { auto: boolean; onChange: (auto: boolean) => void }) {
  return (
    <section className="panel p-6 sm:p-8 lg:col-span-2">
      <h2 className="display text-[1.5rem]" id="dispatch">Dispatch with Shiprocket</h2>
      <p className="mt-2 text-[0.9rem] text-ink-soft">Who books the courier when an order comes in.</p>
      <div role="radiogroup" aria-labelledby="dispatch" className="mt-6 grid gap-4 md:grid-cols-2">
        {DISPATCH.map((d) => {
          const on = d.auto === auto;
          return (
            <label
              key={d.title}
              className={clsx(
                "relative block cursor-pointer border p-5 transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold sm:p-6",
                on ? "border-ink bg-gold-pale/45" : "border-line hover:border-gold",
              )}
            >
              <input type="radio" name="dispatch" className="sr-only" checked={on} onChange={() => onChange(d.auto)} />
              <span className="flex items-center gap-3">
                <span aria-hidden className={clsx("grid h-5 w-5 shrink-0 place-items-center rounded-full border", on ? "border-ink" : "border-faint")}>
                  {on && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
                </span>
                <span className="display text-[1.35rem] leading-none">{d.title}</span>
              </span>
              <span className="mt-3 block text-[0.88rem] leading-relaxed text-ink-soft">{d.help}</span>
              <ol className="mt-4 space-y-1.5 text-[0.85rem]">
                {d.steps.map((s, i) => (
                  <li key={s} className={clsx("flex gap-3", i === 2 ? "font-semibold text-ink" : "text-muted")}>
                    <span aria-hidden className="w-3 shrink-0 tabular-nums">{i + 1}</span>{s}
                  </li>
                ))}
              </ol>
            </label>
          );
        })}
      </div>
      <p className="mt-5 text-[0.85rem] leading-relaxed text-muted">
        Cash-on-delivery orders follow the same choice. Shiprocket takes each courier&apos;s charge from your Shiprocket wallet and
        needs at least ₹100 in it; with less, no courier is booked and the order is marked in Orders.
      </p>
    </section>
  );
}

export default function ShippingPage() {
  const { data, error, loading, reload } = useLoad(getShipping);
  const [form, setForm] = useState<AdminShipping | null>(null);
  const [busy, setBusy] = useState(false);
  const flash = useFlash();
  useEffect(() => { if (data) setForm(data); }, [data]);

  const set = (p: Partial<AdminShipping>) => setForm((f) => (f ? { ...f, ...p } : f));
  const dirty = form && data && JSON.stringify(form) !== JSON.stringify(data);

  const save = async () => {
    if (!form || !data) return;
    if (!Number.isFinite(form.fee) || form.fee < 0) return flash.show(false, "Enter a shipping fee of ₹0 or more.");
    if (form.codMax !== null && (!Number.isFinite(form.codMax) || form.codMax <= 0)) return flash.show(false, "Enter a COD limit above ₹0, or leave it empty for no limit.");
    const dispatchChanged = form.autoDispatch !== data.autoDispatch;
    setBusy(true);
    try {
      if (dispatchChanged && form.autoDispatch) {
        const waiting = await countAwaitingCourier();
        if (waiting && !window.confirm(`${orders(waiting)} from the last ${AUTO_DISPATCH_DAYS} days ${waiting === 1 ? "has" : "have"} no courier yet. With automatic dispatch, Shiprocket books ${waiting === 1 ? "it" : "them"} within about half an hour and charges your wallet. If you already sent any another way, mark it as Shipped in Orders first.\n\nSwitch to automatic?`)) return;
      }
      await saveShipping(form);
      await reload();
      flash.show(true, !dispatchChanged ? "Saved. New visitors see it straight away."
        : form.autoDispatch ? "Saved. Shiprocket now dispatches new orders by itself."
        : "Saved. New orders now wait for you to press “Book courier” in Orders.");
    } catch (err) {
      flash.show(false, (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-10">
      <PageHead
        eyebrow="Delivery"
        title={<>Shipping &amp; <em className="text-gold-deep">cash on delivery</em></>}
        help="How orders are dispatched, what shipping costs and who can pay on delivery. The website and the payment server follow what you save here."
      >
        {dirty && (
          <button onClick={save} disabled={busy} className="btn btn-primary">
            {busy ? <span className="flex items-center gap-3"><Spinner /> Saving</span> : "Save changes"}
          </button>
        )}
      </PageHead>

      {loading && !form ? <Loading label="Loading settings" /> : error ? <ErrorNote error={error} retry={reload} /> : form && (
        <div className="grid gap-6 lg:grid-cols-2">
          <DispatchChoice auto={form.autoDispatch} onChange={(v) => set({ autoDispatch: v })} />
          <section className="panel p-6 sm:p-8">
            <h2 className="display text-[1.5rem]">Shipping fee</h2>
            <div className="mt-4 divide-y divide-line">
              <Toggle on={form.enabled} onChange={(v) => set({ enabled: v })} label="Charge for shipping" help="Off: every order ships free." />
              <div className="py-5">
                <Input label="Flat fee per order (₹)" type="number" min={0} step={1} value={String(form.fee)} disabled={!form.enabled} onChange={(e) => set({ fee: Number(e.target.value) })} />
                <p className="mt-2 text-[0.82rem] text-muted">One fee for the whole order, the same for online payment and COD.</p>
              </div>
            </div>
          </section>

          <section className="panel p-6 sm:p-8">
            <h2 className="display text-[1.5rem]">Cash on delivery</h2>
            <div className="mt-4 divide-y divide-line">
              <Toggle on={form.codEnabled} onChange={(v) => set({ codEnabled: v })} label="Offer cash on delivery" help="Off: customers can only pay online." />
              <div className="py-5">
                <Input
                  label="Highest order total for COD (₹)"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="No limit"
                  value={form.codMax === null ? "" : String(form.codMax)}
                  disabled={!form.codEnabled}
                  onChange={(e) => set({ codMax: e.target.value === "" ? null : Number(e.target.value) })}
                />
                <p className="mt-2 text-[0.82rem] text-muted">Leave it empty for no limit. Compared with the total including shipping.</p>
              </div>
              <Toggle
                on={form.codConfirm}
                onChange={(v) => set({ codConfirm: v })}
                disabled={!form.codEnabled}
                label="Confirm each COD order before it ships"
                help="On: a COD order waits in Orders until you press “Confirm COD order”, then goes to Shiprocket."
              />
            </div>
          </section>
        </div>
      )}
      {flash.node}
    </div>
  );
}
