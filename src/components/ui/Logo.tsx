import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";

/**
 * The gold Meraki Blends mark. `sizes` is the width it is drawn at (the header's: 88 px, 124 px from
 * 1280 px), set a little above it so every screen gets a file at least as wide as the mark it draws:
 * a small, sharp file rather than the 781 px original scaled down in the browser.
 */
export function Logo({ className, priority, sizes = "(min-width: 1280px) 160px, 120px" }: { className?: string; priority?: boolean; sizes?: string }) {
  return (
    <Link href="/" aria-label="Meraki Blends, home" className={clsx("group relative block", className)}>
      <Image src="/brand/logo.webp" alt="Meraki Blends, crafted with soul" width={779} height={529} sizes={sizes} quality={90} priority={priority} className="h-full w-auto object-contain transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
    </Link>
  );
}
