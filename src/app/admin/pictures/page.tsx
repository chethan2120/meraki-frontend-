"use client";

import { useState } from "react";
import { readContent, writeContent } from "@/lib/adminContent";
import { CONTENT_KEYS, readPages } from "@/lib/content";
import { pageHeroes } from "@/lib/data/site";
import type { PageHeroSlide, PageKey } from "@/lib/types";
import { Badge, ErrorNote, Loading, PageHead, useLoad } from "@/components/admin/ui";
import { Block, RowTools, SaveBar, Text, Thumb, UploadButton, move, useDraft } from "@/components/admin/edit";

type Pages = Partial<Record<PageKey, PageHeroSlide[]>>;

const PAGES: { key: PageKey; name: string; href: string; tip: string }[] = [
  { key: "default", name: "All pages", href: "/bulk-orders", tip: "Used on Bulk orders, and on every page below that has no pictures of its own." },
  { key: "collections", name: "Collections", href: "/collections", tip: "One wide picture at a time, with its description under it." },
  { key: "story", name: "Our story", href: "/story", tip: "Three pictures side by side, so add three." },
  { key: "why", name: "Why Meraki", href: "/why-miraki", tip: "Shown in a tall frame beside the title." },
  { key: "locations", name: "Locations", href: "/locations", tip: "One wide picture at a time." },
  { key: "contact", name: "Contact", href: "/contact", tip: "One wide picture at a time, with its description under it." },
];

export default function PicturesPage() {
  const { data, error, loading, reload } = useLoad(async () => readPages((await readContent(CONTENT_KEYS.pages)).get(CONTENT_KEYS.pages)));
  return (
    <div className="space-y-8">
      <PageHead
        eyebrow="Website"
        title={<>Page <em className="text-gold-deep">pictures</em></>}
        help="The pictures at the top of each page. Use wide photos (about 2400 × 1000) with the bottle in the middle and no words on them: the sides are trimmed on narrow screens."
      />
      {loading && !data ? <Loading label="Loading the pictures" /> : error ? <ErrorNote error={error} retry={reload} /> : data && <Editor saved={data} />}
    </div>
  );
}

function Editor({ saved }: { saved: Pages }) {
  const [open, setOpen] = useState<PageKey>("default");
  const e = useDraft<Pages>(saved, async (v) => {
    const kept = Object.fromEntries(Object.entries(v).filter(([, l]) => l?.length)) as Pages;
    await writeContent(CONTENT_KEYS.pages, Object.keys(kept).length ? kept : null);
    return kept;
  });
  const page = PAGES.find((p) => p.key === open)!;
  const own = e.draft[open];
  const shown = own ?? (open !== "default" ? e.draft.default : undefined) ?? pageHeroes[open];
  const set = (list: PageHeroSlide[] | undefined) => e.setDraft((d) => ({ ...d, [open]: list }));
  const patch = (i: number, p: Partial<PageHeroSlide>) => set(shown.map((s, j) => (j === i ? { ...s, ...p } : s)));

  return (
    <>
      <div role="group" aria-label="Pages" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {PAGES.map((p) => <button key={p.key} type="button" onClick={() => setOpen(p.key)} aria-pressed={open === p.key} className="chip shrink-0 whitespace-nowrap">{p.name}</button>)}
      </div>
      <Block
        title={<span className="flex flex-wrap items-center gap-3">{page.name} <Badge tone={own ? "gold" : "grey"}>{own ? "Your pictures" : open !== "default" && e.draft.default ? "Same as All pages" : "Website's own"}</Badge></span>}
        help={<>{page.tip} <a href={page.href} target="_blank" rel="noopener" className="ulink text-ink">See the page</a></>}
      >
        <ul className="space-y-5">
          {shown.map((s, i) => (
            <li key={s.image_url + i} className="border border-line p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="numeral text-gold-deep">{i + 1}</span>
                <RowTools i={i} count={shown.length} name={`picture ${i + 1}`} onMove={(to) => set(move(shown, i, to))} onRemove={shown.length > 1 ? () => set(shown.filter((_, j) => j !== i)) : undefined} />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div>
                  <p className="field-label mb-2">Computers and tablets</p>
                  <Thumb src={s.image_url} className="aspect-[3/1] w-full" sizes="600px" />
                  <div className="mt-3"><UploadButton folder="pages" minWidth={1800} label="Change" onDone={(u) => patch(i, { image_url: u.url, image_url_tablet: u.url, ...(s.image_url_mobile === s.image_url_tablet || s.image_url_mobile.startsWith("/images/") ? { image_url_mobile: u.url } : {}) })} /></div>
                </div>
                <div>
                  <p className="field-label mb-2">Phones</p>
                  <Thumb src={s.image_url_mobile} className="aspect-[16/10] w-full" sizes="300px" />
                  <div className="mt-3"><UploadButton folder="pages" minWidth={1000} label="Change" onDone={(u) => patch(i, { image_url_mobile: u.url })} /></div>
                </div>
              </div>
              <div className="mt-4"><Text label="What the picture shows" max={120} value={s.alt} onChange={(alt) => patch(i, { alt })} placeholder="e.g. A bottle of OSM on dark stone" /></div>
            </li>
          ))}
        </ul>
        {shown.length < 6 && (
          <div className="mt-5"><UploadButton folder="pages" minWidth={1800} label="Add a picture" onDone={(u) => set([...shown, { image_url: u.url, image_url_tablet: u.url, image_url_mobile: u.url, alt: "" }])} /></div>
        )}
        <SaveBar dirty={e.dirty} busy={e.busy} onSave={e.commit} onUndo={e.undo} flash={e.flash.node} label="Save pictures">
          {own && <button type="button" onClick={() => set(undefined)} className="ulink text-[0.8rem] text-ink-soft">Remove your pictures from this page</button>}
        </SaveBar>
      </Block>
    </>
  );
}
