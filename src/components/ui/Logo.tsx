import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";

/**
 * The gold Meraki Blends mark: the original foil gold, smoothed so its speckle no longer blurs the
 * letters at header size, with slightly fuller strokes. A band of light crosses the gold now and then,
 * like foil catching the light (`.logo-shine` in globals.css). `sizes` is the width it is drawn at (the header's: 95 px, 136 px from 1280 px), set a little above it so every screen gets a file at least as wide as the mark it draws:
 * a small, sharp file rather than the 781 px original scaled down in the browser.
 */
export function Logo({ className, priority, sizes = "(min-width: 1280px) 160px, 120px" }: { className?: string; priority?: boolean; sizes?: string }) {
  return (
    <Link href="/" aria-label="Meraki Blends, home" className={clsx("group relative block", className)}>
      <span className="relative block h-full w-fit transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03]">
        <Image src="/brand/logo.webp" alt="Meraki Blends, crafted with soul" width={779} height={529} sizes={sizes} quality={90} priority={priority} className="h-full w-auto object-contain" />
        <span aria-hidden className="logo-shine pointer-events-none absolute inset-0" />
      </span>
    </Link>
  );
}
