"use client";

import { useMemo, useState } from "react";
import { deleteEnquiry, ENQUIRY_STATUS, listEnquiries, setEnquiryStatus, when, type AdminEnquiry } from "@/lib/admin";
import { PhoneLink, phoneDigits } from "@/components/admin/PhoneLink";
import { download, toCsv } from "@/lib/csv";
import { Badge, Empty, ErrorNote, Input, Loading, PageHead, useFlash, useLoad } from "@/components/admin/ui";

const statusLabel = (s: string) => ENQUIRY_STATUS.find(([k]) => k === s)?.[1] ?? s;

/** Where a message was written. The older website's forms save here too. */
const SOURCES = [
  { key: "contact", label: "Contact us", test: (s: string) => /contact/.test(s) },
  { key: "bulk", label: "Bulk orders", test: (s: string) => /bulk|corporate|gift/.test(s) },
  { key: "product", label: "About a product", test: (s: string) => /^product/.test(s) },
  { key: "locations", label: "Locations", test: (s: string) => /location/.test(s) },
  { key: "other", label: "Other", test: () => true },
] as const;
const sourceOf = (e: AdminEnquiry) => SOURCES.find((x) => x.test((e.source ?? "").toLowerCase()))!;

function saveSheet(list: AdminEnquiry[], part: string) {
  const day = new Date().toLocaleDateString("en-CA"); // 2026-12-29
  download(`meraki-enquiries-${part}-${day}.csv`, toCsv(
    ["Date", "Name", "Phone", "Email", "From", "About", "Message", "Address", "Status"],
    list.map((e) => [when(e.created_at), e.customer_name, phoneDigits(e.customer_phone), e.customer_email, sourceOf(e).label, e.product_name || e.subject, e.message, e.delivery_address, statusLabel(e.status)]),
  ));
}

export default function EnquiriesPage() {
  const { data, setData, error, loading, reload } = useLoad(listEnquiries);
  const [filter, setFilter] = useState<string>("new");
  const [source, setSource] = useState<string>("all");
  const [query, setQuery] = useState("");

  const fromHere = useMemo(() => (data ?? []).filter((e) => source === "all" || sourceOf(e).key === source), [data, source]);
  const sources = SOURCES.filter((s) => (data ?? []).some((e) => sourceOf(e).key === s.key));
  const counts = Object.fromEntries(ENQUIRY_STATUS.map(([k]) => [k, fromHere.filter((e) => e.status === k).length]));
  const shown = fromHere
    .filter((e) => filter === "all" || e.status === filter)
    .filter((e) => {
      const q = query.trim().toLowerCase();
      return !q || [e.customer_name, e.customer_email, e.customer_phone, e.message, e.product_name].some((v) => (v ?? "").toLowerCase().includes(q));
    });

  return (
    <div className="space-y-8">
      <PageHead
        eyebrow="Customers"
        title={<>Enquiries</>}
        help="Everything customers send from Contact us, Bulk orders and the product pages. Tap a number to call. Mark each one as you reply, so nothing is missed."
      >
        <button onClick={() => saveSheet(shown, source === "all" ? "all" : source)} disabled={!shown.length} className="btn btn-primary btn-sm">Download list ({shown.length})</button>
        <button onClick={reload} className="btn btn-outline btn-sm">Refresh</button>
      </PageHead>

      <div className="grid gap-4 sm:grid-cols-[1fr_18rem] sm:items-end">
        <label className="block sm:max-w-xs">
          <span className="field-label mb-2">Sent from</span>
          <select value={source} onChange={(e) => setSource(e.target.value)} className="field-box !py-2.5">
            <option value="all">Everywhere</option>
            {sources.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
        <Input label="Search" type="search" placeholder="Name, email, phone or words" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="no-scrollbar sm:col-span-2 -mx-1 flex gap-2 overflow-x-auto px-1">
          {[...ENQUIRY_STATUS, ["all", "All"] as const].map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className="chip shrink-0 whitespace-nowrap !px-3.5 !py-2">
              {l} <span className="tabular-nums opacity-60">{k === "all" ? fromHere.length : counts[k] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="-mt-3 text-[0.82rem] text-muted">“Download list” saves the {shown.length === 1 ? "one message" : `${shown.length} messages`} shown below as a sheet for Excel or Google Sheets.</p>

      {loading && !data ? <Loading label="Loading enquiries" /> : error ? <ErrorNote error={error} retry={reload} /> : !shown.length ? (
        <Empty>{query ? `Nothing matches “${query}”.` : filter === "new" ? "No new enquiries. You are all caught up." : "Nothing here."}</Empty>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {shown.map((e) => (
            <EnquiryCard
              key={e.id}
              enquiry={e}
              onChange={(p) => setData((l) => l?.map((x) => (x.id === e.id ? { ...x, ...p } : x)) ?? l)}
              onDeleted={() => setData((l) => l?.filter((x) => x.id !== e.id) ?? l)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function EnquiryCard({ enquiry: e, onChange, onDeleted }: { enquiry: AdminEnquiry; onChange: (p: Partial<AdminEnquiry>) => void; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const flash = useFlash();
  const digits = phoneDigits(e.customer_phone);
  const reached = () => { if (e.status === "new") void run(async () => { await setEnquiryStatus(e.id, "contacted"); onChange({ status: "contacted" }); }); };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      flash.show(false, (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="panel flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="display truncate pb-1 text-[1.25rem] leading-tight">{e.customer_name || "No name"}</p>
          <p className="mt-1 text-[0.78rem] text-muted">{when(e.created_at)} · {sourceOf(e).label}</p>
        </div>
        <Badge tone={e.status === "new" ? "gold" : e.status === "contacted" ? "ink" : "grey"}>{statusLabel(e.status)}</Badge>
      </div>

      {(e.product_name || e.subject) && <p className="mt-4 text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">{e.product_name || e.subject}</p>}
      {e.message && <p className="mt-2 whitespace-pre-line text-[0.95rem] leading-relaxed text-ink-soft">{e.message}</p>}
      {e.delivery_address && <p className="mt-3 whitespace-pre-line text-[0.85rem] text-muted">{e.delivery_address}</p>}

      <div className="mb-5 mt-4 space-y-1.5 text-[0.92rem]">
        {e.customer_phone && <p><PhoneLink phone={e.customer_phone} name={e.customer_name} className="ulink text-ink" /></p>}
        {e.customer_email && <p><a href={`mailto:${e.customer_email}`} className="ulink break-all text-ink-soft">{e.customer_email}</a></p>}
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {digits.length >= 6 && <PhoneLink phone={e.customer_phone} name={e.customer_name} className="btn btn-primary btn-sm !px-4">Call</PhoneLink>}
        {digits.length === 10 && <a href={`https://wa.me/91${digits}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm !px-4">WhatsApp</a>}
        {e.customer_email && <a href={`mailto:${e.customer_email}?subject=${encodeURIComponent("Your message to Meraki Blends")}`} className="btn btn-outline btn-sm !px-4">Email</a>}
        {e.status === "new" && <button type="button" disabled={busy} onClick={reached} className="btn btn-sm !px-2 text-ink-soft hover:text-ink">Mark as contacted</button>}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <label>
          <span className="sr-only">Status</span>
          <select
            value={e.status}
            disabled={busy}
            onChange={(ev) => { const s = ev.target.value; void run(async () => { await setEnquiryStatus(e.id, s); onChange({ status: s }); }); }}
            className="field-box !w-auto !py-2"
          >
            {ENQUIRY_STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <button
          disabled={busy}
          onClick={() => { if (window.confirm("Delete this enquiry for good?")) void run(async () => { await deleteEnquiry(e.id); onDeleted(); }); }}
          className="ml-auto text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-danger"
        >
          Delete
        </button>
        {flash.node}
      </div>
    </li>
  );
}
