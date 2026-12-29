"use client";

import clsx from "clsx";
import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { edgeColor, uploadPhoto, type Uploaded } from "@/lib/adminUpload";
import { imageExists } from "@/lib/images";
import { useStore } from "@/lib/store";
import { Spinner } from "../account/Field";
import { ArrowRight, CloseIcon, PlusIcon } from "../ui/Icons";
import { Sheet } from "./Sheet";
import { useFlash } from "./ui";

/* ---------- one part of the website being edited ---------- */

/** Keeps a draft beside what is saved: the page shows "Save" only when they differ, and warns before it is left unsaved. */
export function useDraft<T>(saved: T, save: (v: T) => Promise<T | void>, done = "Saved. The website shows it now.") {
  const [base, setBase] = useState(saved);
  const [draft, setDraft] = useState(saved);
  const [busy, setBusy] = useState(false);
  const flash = useFlash();
  const dirty = useMemo(() => JSON.stringify(base) !== JSON.stringify(draft), [base, draft]);
  useUnsaved(dirty);

  const commit = async () => {
    setBusy(true);
    try {
      const kept = (await save(draft)) ?? draft;
      setBase(kept);
      setDraft(kept);
      flash.show(true, done);
    } catch (e) {
      flash.show(false, (e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { draft, setDraft, dirty, busy, commit, undo: () => setDraft(base), flash, reset: (v: T) => { setBase(v); setDraft(v); } };
}

/** Asks before leaving a page with changes that were not saved (closing the tab, or another admin page). */
export function useUnsaved(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const closing = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    const leaving = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin || a.pathname === location.pathname) return;
      if (!window.confirm("You have changes that are not saved. Leave this page and lose them?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", closing);
    document.addEventListener("click", leaving, true);
    return () => {
      window.removeEventListener("beforeunload", closing);
      document.removeEventListener("click", leaving, true);
    };
  }, [dirty]);
}

/** "Save" and "Undo", kept at the foot of the screen while there is something to save. */
export function SaveBar({ dirty, busy, onSave, onUndo, flash, label = "Save", children }: {
  dirty: boolean; busy: boolean; onSave: () => void; onUndo?: () => void; flash: React.ReactNode; label?: string; children?: React.ReactNode;
}) {
  return (
    <div className={clsx("z-20 mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line py-4", dirty && "sticky bottom-0 -mx-5 bg-paper/95 px-5 shadow-[0_-16px_30px_-26px_rgb(42_27_20/0.6)] backdrop-blur sm:-mx-7 sm:px-7")}>
      <button type="button" onClick={onSave} disabled={!dirty || busy} className="btn btn-primary btn-sm">
        {busy ? <span className="flex items-center gap-2"><Spinner /> Saving</span> : label}
      </button>
      {dirty && !busy && onUndo && <button type="button" onClick={onUndo} className="text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-ink">Undo changes</button>}
      {flash ?? (dirty && !busy && <span className="text-[0.85rem] text-muted">Not saved yet</span>)}
      {children && <span className="ml-auto">{children}</span>}
    </div>
  );
}

/* ---------- fields ---------- */

export function Area({ label, help, max, value, onChange, rows = 3, placeholder }: {
  label: string; help?: string; max?: number; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="field-label mb-2">{label}</span>
      <textarea rows={rows} maxLength={max} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="field-box resize-y leading-relaxed" />
      {(help || max) && (
        <span className="mt-1.5 flex justify-between gap-4 text-[0.78rem] text-muted">
          <span>{help}</span>
          {max && <span className="shrink-0 tabular-nums">{value.length}/{max}</span>}
        </span>
      )}
    </label>
  );
}

export function Text({ label, help, max, value, onChange, placeholder, list }: {
  label: string; help?: string; max?: number; value: string; onChange: (v: string) => void; placeholder?: string; list?: string[];
}) {
  const id = useId();
  return (
    <label className="block">
      <span className="field-label mb-2">{label}</span>
      <input value={value} maxLength={max} placeholder={placeholder} list={list ? id : undefined} onChange={(e) => onChange(e.target.value)} className="field-box !py-2.5" />
      {list && <datalist id={id}>{list.map((o) => <option key={o} value={o} />)}</datalist>}
      {help && <span className="mt-1.5 block text-[0.78rem] text-muted">{help}</span>}
    </label>
  );
}

export function Select({ label, help, value, onChange, options }: { label: string; help?: string; value: string; onChange: (v: string) => void; options: (readonly [string, string])[] }) {
  return (
    <label className="block">
      <span className="field-label mb-2">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field-box !py-2.5">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {help && <span className="mt-1.5 block text-[0.78rem] text-muted">{help}</span>}
    </label>
  );
}

/** Up, down and remove, for a list whose order matters. */
export function RowTools({ i, count, onMove, onRemove, name }: { i: number; count: number; onMove: (to: number) => void; onRemove?: () => void; name: string }) {
  const b = "grid h-10 w-10 place-items-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-30 disabled:hover:border-line";
  return (
    <span className="flex gap-1.5">
      <button type="button" className={b} disabled={i === 0} onClick={() => onMove(i - 1)} aria-label={`Move ${name} up`}><ArrowRight size={15} className="-rotate-90" /></button>
      <button type="button" className={b} disabled={i === count - 1} onClick={() => onMove(i + 1)} aria-label={`Move ${name} down`}><ArrowRight size={15} className="rotate-90" /></button>
      {onRemove && <button type="button" className={clsx(b, "hover:!border-danger hover:!text-danger")} onClick={onRemove} aria-label={`Remove ${name}`}><CloseIcon size={15} /></button>}
    </span>
  );
}

export const move = <T,>(list: T[], from: number, to: number): T[] => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/* ---------- photos ---------- */

/** Shows a photo whole. A photo that is not there yet is a quiet empty box. */
export function Thumb({ src, className, sizes = "160px" }: { src: string | null; className?: string; sizes?: string }) {
  return (
    <span className={clsx("relative block overflow-hidden bg-champagne", className)}>
      {src && imageExists(src) ? <Image src={src} alt="" fill sizes={sizes} className="object-contain" /> : <span className="absolute inset-0 grid place-items-center text-[0.68rem] text-muted">No photo</span>}
    </span>
  );
}

/** Opens the file picker, uploads, and hands back the photo with the colour of its edges. */
export function UploadButton({ folder, onDone, label = "Upload a photo", minWidth = 0, className }: { folder: string; onDone: (u: Uploaded) => void; label?: string; minWidth?: number; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ bad: boolean; text: string } | null>(null);

  const take = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setNote(null);
    try {
      const u = await uploadPhoto(file, folder);
      onDone(u);
      if (minWidth && u.width < minWidth) setNote({ bad: false, text: `This photo is ${u.width} pixels wide. One of ${minWidth} or more will look sharper.` });
    } catch (e) {
      setNote({ bad: true, text: (e as Error).message });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <span className={clsx("block", className)}>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void take(e.target.files?.[0])} />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn btn-outline btn-sm">
        {busy ? <span className="flex items-center gap-2"><Spinner /> Uploading</span> : <><PlusIcon size={13} /> {label}</>}
      </button>
      {note && <span role={note.bad ? "alert" : "status"} className={clsx("mt-2 block max-w-sm text-[0.8rem]", note.bad ? "text-danger" : "text-amber")}>{note.text}</span>}
    </span>
  );
}

/** Upload a photo, or pick one the website already has. */
export function PhotoChoice({ folder, onPick, minWidth, label }: { folder: string; onPick: (url: string, color: string | null) => void; minWidth?: number; label?: string }) {
  const [open, setOpen] = useState(false);
  const { products } = useStore();
  const photos = useMemo(() => [...new Set(products.flatMap((p) => p.image_urls))].filter(imageExists), [products]);
  const pick = useCallback(async (url: string) => { setOpen(false); onPick(url, await edgeColor(url)); }, [onPick]);
  return (
    <span className="flex flex-wrap items-start gap-3">
      <UploadButton folder={folder} minWidth={minWidth} label={label} onDone={(u) => onPick(u.url, u.color)} />
      <button type="button" onClick={() => setOpen(true)} className="ulink py-2 text-[0.8rem] text-ink-soft">Choose from the website</button>
      {open && (
        <Sheet title="Choose a photo" wide onClose={() => setOpen(false)}>
          <p className="mt-2 text-[0.9rem] text-ink-soft">The product photos already on the website.</p>
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {photos.map((src) => (
              <button key={src} type="button" onClick={() => void pick(src)} aria-label="Use this photo" className="outline-offset-2 transition-opacity hover:opacity-80">
                <Thumb src={src} className="aspect-[4/5] w-full" sizes="150px" />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </span>
  );
}

/** A titled block of an admin page. */
export function Block({ title, help, children, id }: { title: React.ReactNode; help?: React.ReactNode; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="panel scroll-mt-28 p-5 sm:p-7">
      <h2 className="display text-[1.6rem] leading-tight">{title}</h2>
      {help && <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-ink-soft">{help}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
