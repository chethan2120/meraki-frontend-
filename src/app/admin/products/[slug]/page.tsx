"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { AdminSize } from "@/lib/admin";
import { createItem, deleteItem, itemSizes, listItems, saveItem, type AdminItem, type ItemForm } from "@/lib/adminContent";
import { displayName, FAMILY_OPTIONS, parseShort } from "@/lib/catalog";
import type { Collection } from "@/lib/types";
import { Badge, ErrorNote, Input, Loading, PageHead, Toggle, useFlash, useLoad } from "@/components/admin/ui";
import { Area, Block, RowTools, SaveBar, Select, Text, Thumb, UploadButton, move, useDraft } from "@/components/admin/edit";
import { SizesEditor, confirmJumps, sizesProblem } from "@/components/admin/SizesEditor";
import { ArrowLeft } from "@/components/ui/Icons";

/** The product as the form shows it: lists are typed as words with commas. */
interface Draft {
  name: string; on: boolean; collection: string; category: string; family: string;
  vibe: string; best: string; line: string; description: string;
  top: string; heart: string; base: string;
  photos: string[]; signature: boolean;
  sizes: AdminSize[]; stock: string; pack: string;
}

const words = (s: string) => s.split(/[,•\n]/).map((x) => x.trim()).filter(Boolean);
const joined = (l: string[]) => l.join(", ");
const one = (ml: number, price = 0): AdminSize => ({ ml, size_tier: null, flower_count: null, price });

function draftOf(it: AdminItem): Draft {
  const p = it.view;
  const short = parseShort(p);
  return {
    name: p.name, on: it.on, collection: p.collection ?? "unisex", category: p.category, family: p.family ?? "",
    vibe: joined(short?.vibe ?? []), best: joined(short?.bestFor ?? []), line: short ? "" : p.short_description, description: p.description,
    top: joined(p.notes_top), heart: joined(p.notes_heart), base: joined(p.notes_base),
    photos: p.image_urls, signature: p.featured_signature,
    sizes: it.row ? itemSizes(it.row) : [], stock: String(it.row?.stock_qty ?? 0), pack: p.pack_label?.match(/\d+/)?.[0] ?? "",
  };
}

const blank = (minis: boolean): Draft => ({
  name: minis ? "Meraki Perfume Minis" : "", on: true, collection: minis ? "unisex" : "women", category: minis ? "Perfume Minis" : "Floral", family: "",
  vibe: "", best: "", line: "", description: "", top: "", heart: "", base: "", photos: [], signature: false,
  sizes: minis ? [one(10)] : [one(50), one(100)], stock: "20", pack: minis ? "8" : "",
});

function formOf(d: Draft, minis: boolean): ItemForm {
  const vibe = words(d.vibe), best = words(d.best);
  return {
    name: d.name.trim(), collection: d.collection as Collection, category: d.category, family: d.family.trim(),
    // the website reads the vibe and "best for" words from this one line
    short_description: minis ? d.line.trim() : vibe.length || best.length ? `Vibe: ${vibe.join(" • ")} Best For: ${best.join(" • ")}` : d.line.trim(),
    description: d.description.trim(), notes_top: words(d.top), notes_heart: words(d.heart), notes_base: words(d.base),
    image_urls: d.photos, featured_signature: d.signature, sizes: d.sizes, stock: Number(d.stock), pack: Number(d.pack) || 0,
  };
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  return <Suspense fallback={<Loading />}>{slug === "new" ? <NewProduct /> : <ExistingProduct key={slug} slug={slug} />}</Suspense>;
}

const Back = () => <Link href="/admin/products" className="inline-flex items-center gap-2 text-[0.8rem] text-muted hover:text-ink"><ArrowLeft size={14} /> All products</Link>;

function NewProduct() {
  const minis = useSearchParams().get("kind") === "minis";
  return <Form key={String(minis)} item={null} minis={minis} />;
}

function ExistingProduct({ slug }: { slug: string }) {
  const { data, error, loading, reload } = useLoad(async () => (await listItems()).find((x) => x.slug === slug) ?? null, [slug]);
  if (loading && !data) return <Loading label="Loading the product" />;
  if (error) return <ErrorNote error={error} retry={reload} />;
  if (!data || data.kind === "off")
    return <div className="space-y-6"><Back /><p className="text-ink-soft">{data ? "This product is not sold on this website, so it has no page to edit." : "There is no product at this address."}</p></div>;
  return <Form item={data} minis={data.kind === "minis"} onSaved={reload} />;
}

function Form({ item, minis, onSaved }: { item: AdminItem | null; minis: boolean; onSaved?: () => Promise<void> }) {
  const router = useRouter();
  const isNew = !item;
  const flash = useFlash();
  const [deleting, setDeleting] = useState(false);
  const e = useDraft<Draft>(item ? draftOf(item) : blank(minis), async (d) => {
    const f = formOf(d, minis);
    if (item) {
      await saveItem(item, f, d.on);
      await onSaved?.();
    } else {
      const slug = await createItem(f, d.on);
      router.replace(`/admin/products/${slug}`);
    }
  }, isNew ? "Added." : "Saved. The website shows it now.");
  const { draft: d, setDraft } = e;
  const set = (patch: Partial<Draft>) => setDraft((x) => ({ ...x, ...patch }));

  const save = () => {
    const say = (t: string) => flash.show(false, t);
    if (!d.name.trim()) return say("Give the product a name.");
    if (minis && !(Number(d.pack) >= 2)) return say("Say how many bottles are in the pack (2 or more).");
    if (d.on && !d.photos.length) return say("Add at least one photo, or turn off “On the website” for now.");
    if (d.on && !d.description.trim()) return say("Write a description, or turn off “On the website” for now.");
    if (isNew || item.row) {
      const problem = sizesProblem(d.sizes, d.stock);
      if (problem) return say(problem);
      if (item?.row && !confirmJumps(d.name, itemSizes(item.row), d.sizes, "ml")) return;
    }
    void e.commit();
  };

  const remove = async () => {
    if (!item || !window.confirm(`Delete ${displayName(item.view)} for good? To only hide it, turn off “On the website” instead.`)) return;
    setDeleting(true);
    try {
      await deleteItem(item);
      e.reset(d);
      router.replace("/admin/products");
    } catch (err) {
      flash.show(false, (err as Error).message);
      setDeleting(false);
    }
  };

  const own = item?.own ?? null;
  const setPhotos = (photos: string[]) => set({ photos });

  return (
    <div className="space-y-6">
      <Back />
      <PageHead
        eyebrow={minis ? "Minis pack" : "Perfume"}
        title={isNew ? <>{minis ? "Add a minis pack" : "Add a perfume"}</> : displayName(item.view)}
        help={isNew ? "Fill in what you know and press Add. You can change everything later. It also joins the product list of the older merakiblends.com website." : own ? "Changes to the name, price and stock also reach the older merakiblends.com website. The words and photos change only this one." : undefined}
      >
        {!isNew && item.on && <Link href={`/product/${item.slug}`} target="_blank" className="btn btn-outline btn-sm">See it on the website</Link>}
        {!isNew && !item.on && <Badge>Hidden</Badge>}
      </PageHead>

      <Block title="Photos" help="The first photo is the main one: it shows in the shop. Tall photos with the bottle in the middle look best.">
        {!!d.photos.length && (
          <ul className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {d.photos.map((src, i) => (
              <li key={src}>
                <div className="relative">
                  <Thumb src={src} className="aspect-[4/5] w-full" sizes="240px" />
                  {i === 0 && <span className="absolute left-2 top-2"><Badge tone="ink">Main</Badge></span>}
                </div>
                <div className="mt-2"><RowTools i={i} count={d.photos.length} name={`photo ${i + 1}`} onMove={(to) => setPhotos(move(d.photos, i, to))} onRemove={() => setPhotos(d.photos.filter((_, j) => j !== i))} /></div>
              </li>
            ))}
          </ul>
        )}
        <UploadButton folder="products" minWidth={900} label="Add a photo" onDone={(u) => setDraft((x) => ({ ...x, photos: [...x.photos, u.url] }))} />
      </Block>

      <Block title={minis ? "About the pack" : "About the perfume"}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {own && minis ? (
            <p className="text-[0.92rem] text-ink-soft sm:col-span-2">{displayName(own)}. Customers choose the perfumes for it on its page.</p>
          ) : (
            <Text label="Name" max={60} value={d.name} onChange={(name) => set({ name })} placeholder={minis ? "Meraki Perfume Minis" : "e.g. SCARLET"} />
          )}
          {minis && !own && <Input label="Bottles in the pack" type="number" inputMode="numeric" min={2} max={24} value={d.pack} disabled={!isNew} onChange={(ev) => set({ pack: ev.target.value })} />}
          {!minis && (
            <>
              <Select label="Who is it for" value={d.collection} onChange={(collection) => set({ collection })} options={[["women", "For her"], ["men", "For him"], ["unisex", "Unisex"]]} />
              <Select label="Scent family" help="The family customers can filter the shop by." value={d.category} onChange={(category) => set({ category })} options={FAMILY_OPTIONS.map((o) => [o.label, o.label] as const)} />
              <Text label="Finer family (if any)" max={60} value={d.family} onChange={(family) => set({ family })} placeholder="e.g. Floral Fruity" />
              <Text label="Vibe" help="Three words, with commas." value={d.vibe} onChange={(vibe) => set({ vibe })} placeholder="Bright, Playful, Feminine" />
              <Text label="Best for" help="With commas." value={d.best} onChange={(best) => set({ best })} placeholder="Daytime, Summer, Beach & vacations" />
            </>
          )}
          {minis && <div className="sm:col-span-2"><Text label="One-line summary" max={160} value={d.line} onChange={(line) => set({ line })} placeholder="Eight signature fragrances in one travel-friendly set." /></div>}
          <div className="sm:col-span-2">
            <Area label="Description" rows={5} max={1500} value={d.description} onChange={(description) => set({ description })} help="Two to four sentences read best." />
          </div>
        </div>
      </Block>

      {!minis && (
        <Block title="Notes" help="What it smells like, with commas between them.">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Text label="Top notes" value={d.top} onChange={(top) => set({ top })} placeholder="Bergamot, Pear" />
            <Text label="Heart notes" value={d.heart} onChange={(heart) => set({ heart })} placeholder="Jasmine, Rose" />
            <Text label="Base notes" value={d.base} onChange={(base) => set({ base })} placeholder="Vanilla, Musk" />
          </div>
        </Block>
      )}

      {(isNew || item.row) && (
        <Block title="Price and stock" help="Checkout charges these prices as soon as you save.">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <SizesEditor sizes={d.sizes} onChange={(sizes) => set({ sizes })} unit="ml" fixed={minis} />
            <Input label="In stock" type="number" inputMode="numeric" min={0} step={1} value={d.stock} onChange={(ev) => set({ stock: ev.target.value })} />
          </div>
        </Block>
      )}

      <div className="panel px-5 pb-1 pt-2 sm:px-7">
        <Toggle on={d.on} onChange={(on) => set({ on })} label="On the website" help="Off: customers do not see it. Nothing is deleted." />
        {!minis && <div className="border-t border-line"><Toggle on={d.signature} onChange={(signature) => set({ signature })} label="Mark as Signature" help="Shows the small gold “Signature” mark on its card." /></div>}
      </div>

      {/* outside the panels, so it stays in view from the photos down to the last switch */}
      <SaveBar dirty={e.dirty || isNew} busy={e.busy} onSave={save} onUndo={e.undo} flash={flash.node ?? e.flash.node} label={isNew ? "Add it" : "Save"}>
        {item && !own && <button type="button" onClick={remove} disabled={deleting} className="text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-danger">Delete</button>}
        {own && !minis && item?.edit && Object.keys(item.edit).some((k) => k !== "on") && (
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Put back the words and photos this website started with? Press Save afterwards to keep them.")) return;
              const start = draftOf({ ...item, view: { ...own, name: d.name } });
              set({ ...start, name: d.name, on: d.on, sizes: d.sizes, stock: d.stock });
            }}
            className="ulink text-[0.8rem] text-ink-soft"
          >
            Put back the original words &amp; photos
          </button>
        )}
      </SaveBar>
    </div>
  );
}
