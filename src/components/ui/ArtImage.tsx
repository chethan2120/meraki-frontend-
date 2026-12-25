import { getImageProps } from "next/image";
import clsx from "clsx";

/**
 * One picture with separate desktop, tablet and phone files (the admin's three uploads),
 * served through <picture> so each screen downloads only its own file.
 * Fills its positioned parent.
 */
export function ArtImage({
  desktop, tablet, mobile, alt, sizes = "100vw", priority, quality = 82, className, fetchPriority, loading,
}: {
  desktop: string; tablet?: string; mobile?: string; alt: string; sizes?: string; priority?: boolean; quality?: number;
  className?: string; fetchPriority?: "high" | "low" | "auto"; loading?: "eager" | "lazy";
}) {
  const common = { alt, fill: true, sizes, quality, priority, ...(priority ? {} : { loading }) } as const;
  const d = getImageProps({ ...common, src: desktop }).props;
  const t = getImageProps({ ...common, src: tablet ?? desktop }).props;
  const { style, ...m } = getImageProps({ ...common, src: mobile ?? tablet ?? desktop }).props;
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={d.srcSet} sizes={sizes} />
      <source media="(min-width: 640px)" srcSet={t.srcSet} sizes={sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...m} style={style} fetchPriority={fetchPriority ?? (priority ? "high" : undefined)} className={clsx("object-cover", className)} />
    </picture>
  );
}
