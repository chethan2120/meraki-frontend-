import available from "@/lib/data/available-images.json";

/** Every picture in public/, with its [width, height] (written by scripts/scan-images.mjs). */
const sizes = available as unknown as Record<string, [number, number] | null>;

/** True when a picture can be requested: a remote URL, or a file listed in public/. */
export const imageExists = (src?: string | null) => !!src && (/^https?:\/\//.test(src) || src in sizes);

/**
 * A picture's own shape (width ÷ height), when it is a file in public/: frames use it to show
 * the whole picture rather than crop it. Null for remote pictures, whose size is not known here.
 */
export const imageRatio = (src?: string | null): number | null => {
  const s = src ? sizes[src] : null;
  return s ? s[0] / s[1] : null;
};
