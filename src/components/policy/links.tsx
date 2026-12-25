import Link from "next/link";

/** Clickable contact details inside policy text. The text shown is exactly the policy's own. */
const cls = "text-ink underline decoration-gold-light decoration-1 underline-offset-[5px] transition-colors duration-300 hover:text-gold-deep hover:decoration-gold";

export const Mail = ({ to = "info@merakiblends.com" }: { to?: string }) => (
  <a href={`mailto:${to}`} className={cls}>{to}</a>
);

export const Tel = ({ n = "+91 98229 15750" }: { n?: string }) => (
  <a href={`tel:${n.replace(/[^\d+]/g, "")}`} className={`whitespace-nowrap ${cls}`}>{n}</a>
);

export const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className={cls}>{children}</a>
);

export const In = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className={cls}>{children}</Link>
);
