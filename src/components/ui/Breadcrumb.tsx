import Link from "next/link";
import { Fragment } from "react";
import clsx from "clsx";

/** Home / Shop / … set in small capitals, with a short gold rule between the steps. */
export function Breadcrumb({ items, className }: { items: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={clsx("text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-muted", className)}>
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {items.map((it, i) => (
          <Fragment key={i}>
            <li className="min-w-0">
              {it.href ? (
                <Link href={it.href} className="ulink transition-colors duration-300 hover:text-ink">{it.label}</Link>
              ) : (
                <span aria-current="page" className="block max-w-[68vw] truncate text-ink sm:max-w-none">{it.label}</span>
              )}
            </li>
            {i < items.length - 1 && <li aria-hidden className="h-px w-5 bg-gold/55" />}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
