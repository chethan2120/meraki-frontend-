"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import { CloseIcon } from "../ui/Icons";

/**
 * A pop-up: a sheet from the foot of the screen on a phone, a centred card on a computer. It is the browser's own
 * dialog, so the Esc key, the phone's back gesture and screen readers all work with it. Tapping outside closes it.
 */
export function Sheet({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className={clsx(
        "fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overflow-y-auto border border-line bg-paper p-0 text-ink shadow-[0_-24px_60px_-30px_rgb(42_27_20/0.5)] backdrop:bg-ink/45 sm:inset-0 sm:m-auto sm:h-fit",
        wide ? "sm:max-w-3xl" : "sm:max-w-md",
      )}
    >
      <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
        <div className="flex items-start justify-between gap-6">
          <h2 className="display text-[1.6rem] leading-tight">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="-mr-2 -mt-1 grid h-10 w-10 shrink-0 place-items-center text-muted hover:text-ink">
            <CloseIcon size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
