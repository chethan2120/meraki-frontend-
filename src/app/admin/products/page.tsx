"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { refreshWebsite, saveProduct, sizesPatch, type AdminSize } from "@/lib/admin";
import { itemSizes, listItems, remake, setOnWebsite, type AdminItem, type ItemKind } from "@/lib/adminContent";
import { displayName } from "@/lib/catalog";
import { Badge, Empty, ErrorNote, Input, Loading, PageHead, Toggle, useFlash, useLoad } from "@/components/admin/ui";
import { Thumb, useUnsaved } from "@/components/admin/edit";
import { SizesEditor, confirmJumps, sizesProblem } from "@/components/admin/SizesEditor";
import { Spinner } from "@/components/account/Field";
import { PlusIcon } from "@/components/ui/Icons";

const GROUPS: { key: ItemKind; title: string; help: string }[] = [
  { key: "perfume", title: "Perfumes", help: "Change a price or the stock right here. Everything else is under “Words & photos”." },
  { key: "minis", title: "Minis packs", help: "Packs of 10 ml bottles that customers fill with perfumes they choose." },
  { key: "off", title: "Not sold on this website", help: "Soaps, candles and the single mini. Kept here so their records stay complete." },
];

export default function ProductsPage() {
  const { data, setData, error, loading, reload } = useLoad(listItems);
  const [showOff, setShowOff] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = (data ?? []).filter((p) => !q || displayName(p.view).toLowerCase().includes(q));

  return (
    <div className="space-y-10">
      <PageHead
        eyebrow="Catalogue"
        title={<>Products <em className="text-gold-deep">&amp; prices</em></>}
        help="What you save here shows on the website within seconds. Orders already placed keep the price they were paid at."
      >
        <Link href="/admin/products/new" className="btn btn-primary btn-sm"><PlusIcon size={13} /> Add a perfume</Link>
        <Link href="/admin/products/new?kind=minis" className="btn btn-outline btn-sm"><PlusIcon size={13} /> Add a minis pack</Link>
      </PageHead>

      <Input aria-label="Find a product" type="search" placeholder="Find a product by name" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full sm:max-w-sm" />

      {loading && !data ? <Loading label="Loading products" /> : error ? <ErrorNote error={error} retry={reload} /> : !list.length ? (
        <Empty>{q ? <>No product matches “{query}”.</> : "No products yet."}</Empty>
      ) : (
        GROUPS.map((g) => {
          const items = list.filter((p) => p.kind === g.key);
          if (!items.length) return null;
          if (g.key === "off" && !showOff && !q)
            return (
              <button key={g.key} onClick={() => setShowOff(true)} className="ulink text-[0.85rem] text-ink-soft">
                Show the {items.length} products not sold on this website (soaps, candles, single mini)
              </button>
            );
          return (
            <section key={g.key} aria-labelledby={`group-${g.key}`}>
              <div className="mb-5">
                <h2 id={`group-${g.key}`} className="display text-[1.7rem]">{g.title} <span className="text-[1rem] text-muted">({items.length})</span></h2>
                <p className="mt-1.5 text-[0.88rem] text-muted">{g.help}</p>
              </div>
              <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {items.map((p) => <ProductCard key={p.slug} item={p} onSaved={(saved) => setData((l) => l?.map((x) => (x.slug === saved.slug ? saved : x)) ?? l)} />)}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}

function ProductCard({ item: p, onSaved }: { item: AdminItem; onSaved: (saved: AdminItem) => void }) {
  const unit = p.view.size_unit || "ml";
  const saved = p.row ? itemSizes(p.row) : [];
  const savedStock = String(p.row?.stock_qty ?? 0);
  const [sizes, setSizes] = useState<AdminSize[]>(saved);
  const [stock, setStock] = useState(savedStock);
  const [busy, setBusy] = useState<"price" | "switch" | null>(null);
  const flash = useFlash();
  const name = displayName(p.view);

  const dirty = JSON.stringify(sizes) !== JSON.stringify(saved) || stock !== savedStock;
  useUnsaved(dirty);
  const left = p.row?.stock_qty ?? 0;

  const save = async () => {
    const problem = sizesProblem(sizes, stock);
    if (problem) return flash.show(false, problem);
    if (!p.row || !confirmJumps(name, saved, sizes, unit)) return;
    setBusy("price");
    try {
      const kept = await saveProduct(p.row.id, sizes, Number(stock));
      const qty = Math.max(0, Math.round(Number(stock)));
      setSizes(kept);
      setStock(String(qty));
      onSaved(remake(p, { row: { ...sizesPatch(kept), stock_qty: qty } }));
      await refreshWebsite();
      flash.show(true, p.on ? "Saved. The website shows it now." : "Saved.");
    } catch (err) {
      flash.show(false, (err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const flip = async (on: boolean) => {
    if (!on && !window.confirm(`Take ${name} off the website? Customers will not see it. You can put it back at any time.`)) return;
    setBusy("switch");
    try {
      onSaved(remake(p, { edit: await setOnWebsite(p, on) }));
      flash.show(true, on ? "On the website now." : "Taken off the website.");
    } catch (err) {
      flash.show(false, (err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <li className={clsx("panel flex flex-col p-5 sm:p-6", dirty && "border-gold/60 shadow-[0_0_0_3px_rgb(168_132_75/0.12)]")}>
      <div className="flex flex-wrap items-start gap-4">
        <Thumb src={p.view.image_url || null} className={clsx("h-20 w-16 shrink-0", !p.on && "opacity-50")} sizes="80px" />
        <div className="min-w-0 flex-1">
          <p className="display text-[1.25rem] leading-tight">{name}</p>
          <p className="mt-2 flex flex-wrap gap-2">
            {p.kind !== "off" && !p.on && <Badge>Hidden</Badge>}
            {left <= 0 ? <Badge tone="red">Sold out</Badge> : left <= 5 ? <Badge tone="amber">{left} left</Badge> : null}
          </p>
        </div>
        {p.kind !== "off" && <Link href={`/admin/products/${p.slug}`} className="btn btn-outline btn-sm shrink-0 !px-4 !tracking-[0.14em] max-sm:w-full">Words &amp; photos</Link>}
      </div>

      {p.row ? (
        <>
          <div className="mt-5"><SizesEditor sizes={sizes} onChange={setSizes} unit={unit} fixed={p.kind === "minis"} /></div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
            <Input label="In stock" type="number" inputMode="numeric" min={0} step={1} value={stock} onChange={(e) => setStock(e.target.value)} className="w-32" />
            <div className="flex items-center gap-3">
              {dirty && !busy && (
                <button type="button" onClick={() => { setSizes(saved); setStock(savedStock); }} className="text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-ink">Undo</button>
              )}
              <button type="button" onClick={save} disabled={!dirty || !!busy} className="btn btn-primary btn-sm">
                {busy === "price" ? <span className="flex items-center gap-2"><Spinner /> Saving</span> : "Save"}
              </button>
            </div>
          </div>
        </>
      ) : (
        <p className="mt-5 text-[0.88rem] text-muted">This product has no price in the store database, so customers cannot buy it yet.</p>
      )}

      {p.kind !== "off" && (
        <div className="mt-4 border-t border-line">
          <Toggle on={p.on} onChange={(v) => void flip(v)} disabled={!!busy} label="On the website" />
        </div>
      )}
      {flash.node && <div className="mt-2">{flash.node}</div>}
    </li>
  );
}
