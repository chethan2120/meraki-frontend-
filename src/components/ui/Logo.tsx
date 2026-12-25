import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";

/** The gold Meraki Blends mark. `compact` shows the emblem and wordmark only (no tagline crop). */
export function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label="Meraki Blends, home" className={clsx("group relative block", className)}>
      <Image src="/brand/logo.webp" alt="Meraki Blends, crafted with soul" width={779} height={529} priority={priority} className="h-full w-auto object-contain transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
    </Link>
  );
}
