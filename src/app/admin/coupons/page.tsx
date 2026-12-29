"use client";

import { useState } from "react";
import { couponCode, createCoupon, deleteCoupon, listCoupons, updateCoupon, when, type AdminCoupon } from "@/lib/admin";
import { Badge, Empty, ErrorNote, Input, Loading, PageHead, Toggle, useFlash, useLoad } from "@/components/admin/ui";
import { Spinner } from "@/components/account/Field";

const validPercent = (n: number) => Number.isInteger(n) && n >= 1 && n <= 90;

export default function CouponsPage() {
  const { data, setData, error, loading, reload } = useLoad(listCoupons);
  const flash = useFlash();

  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("10");
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = couponCode(code);
    const p = Number(percent);
    if (!/^[A-Z0-9_-]{3,20}$/.test(c)) return flash.show(false, "Use 3 to 20 letters or numbers for the code, with no spaces.");
    if (!validPercent(p)) return flash.show(false, "The discount must be a whole number from 1 to 90.");
    setBusy(true);
    try {
      await createCoupon(c, p, active);
      setCode("");
      flash.show(true, `${c} is ready. Customers can type it at checkout.`);
      await reload();
    } catch (err) {
      flash.show(false, (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const patch = (id: string, p: Partial<AdminCoupon>) => setData((list) => list?.map((c) => (c.id === id ? { ...c, ...p } : c)) ?? list);

  return (
    <div className="space-y-10">
      <PageHead
        eyebrow="Discounts"
        title={<>Coupon <em className="text-gold-deep">codes</em></>}
        help="Customers type a code in checkout. Its percentage comes off the product price (shipping is not discounted), and the payment server checks the code again before charging."
      />

      <form onSubmit={add} className="panel grid gap-6 p-6 sm:p-8 md:grid-cols-[1.4fr_0.8fr_auto] md:items-end">
        <div className="md:col-span-3">
          <h2 className="display text-[1.5rem]">New coupon</h2>
        </div>
        <Input label="Code" placeholder="e.g. DIWALI15" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} required autoCapitalize="characters" />
        <Input label="Discount %" type="number" min={1} max={90} step={1} value={percent} onChange={(e) => setPercent(e.target.value)} required />
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? <span className="flex items-center gap-3"><Spinner /> Adding</span> : "Add coupon"}
        </button>
        <div className="md:col-span-3">
          <Toggle on={active} onChange={setActive} label="Turn it on now" help="Off: the code is saved but checkout will not accept it until you turn it on." />
          {flash.node}
        </div>
      </form>

      <section aria-labelledby="coupon-list">
        <h2 id="coupon-list" className="field-label mb-4">All coupons</h2>
        {loading && !data ? <Loading label="Loading coupons" /> : error ? <ErrorNote error={error} retry={reload} /> : !data?.length ? (
          <Empty>No coupons yet. Add the first one above.</Empty>
        ) : (
          <ul className="space-y-3">
            {data.map((c) => <CouponRow key={c.id} coupon={c} onChange={(p) => patch(c.id, p)} onDeleted={() => setData((l) => l?.filter((x) => x.id !== c.id) ?? l)} />)}
          </ul>
        )}
      </section>
    </div>
  );
}

function CouponRow({ coupon: c, onChange, onDeleted }: { coupon: AdminCoupon; onChange: (p: Partial<AdminCoupon>) => void; onDeleted: () => void }) {
  const [percent, setPercent] = useState(String(c.discount_percent));
  const [busy, setBusy] = useState(false);
  const flash = useFlash();
  const dirty = Number(percent) !== c.discount_percent;

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      flash.show(true, ok);
    } catch (err) {
      flash.show(false, (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="min-w-[10rem] flex-1">
          <p className="font-mono text-[1.15rem] font-semibold tracking-[0.12em] text-ink">{c.code}</p>
          <p className="mt-1 text-[0.78rem] text-muted">Added {when(c.created_at)}</p>
        </div>
        <Badge tone={c.is_active ? "green" : "grey"}>{c.is_active ? "On" : "Off"}</Badge>
        <div className="flex items-center gap-2">
          <Input aria-label={`Discount for ${c.code}`} type="number" min={1} max={90} step={1} value={percent} onChange={(e) => setPercent(e.target.value)} className="w-24" />
          <span className="text-ink-soft">% off</span>
          {dirty && (
            <button
              disabled={busy || !validPercent(Number(percent))}
              onClick={() => run(async () => { await updateCoupon(c.id, { discount_percent: Number(percent) }); onChange({ discount_percent: Number(percent) }); }, "Discount saved.")}
              className="btn btn-primary btn-sm"
            >
              Save
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={busy}
            onClick={() => run(async () => { await updateCoupon(c.id, { is_active: !c.is_active }); onChange({ is_active: !c.is_active }); }, c.is_active ? `${c.code} is off.` : `${c.code} is on.`)}
            className="btn btn-outline btn-sm"
          >
            {c.is_active ? "Turn off" : "Turn on"}
          </button>
          <button
            disabled={busy}
            onClick={() => {
              if (!window.confirm(`Delete ${c.code}? Customers will no longer be able to use it.`)) return;
              void run(async () => { await deleteCoupon(c.id); onDeleted(); }, "Deleted.");
            }}
            className="btn btn-sm border border-danger/40 text-danger hover:bg-danger hover:text-paper"
          >
            Delete
          </button>
        </div>
      </div>
      {flash.node && <div className="mt-3">{flash.node}</div>}
    </li>
  );
}
