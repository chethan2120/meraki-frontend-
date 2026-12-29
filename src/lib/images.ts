import available from "@/lib/data/available-images.json";

/** Every picture in public/, with its [width, height] (written by scripts/scan-images.mjs). */
const sizes = available as unknown as Record<string, [number, number] | null>;

/** True when a picture can be requested: a remote URL, or a file listed in public/. */
export const imageExists = (src?: string | null) => !!src && (/^https?:\/\//.test(src) || src in sizes);

/**
 * A picture's own shape (width ÷ height), when it is a file in public/: frames use it to show
 * the whole picture rather than crop it. A picture uploaded in the admin portal carries its size in its
 * name ("…-1600x2000.webp"). Null for other remote pictures, whose size is not known here.
 */
export const imageRatio = (src?: string | null): number | null => {
  const s = src ? sizes[src] : null;
  if (s) return s[0] / s[1];
  const named = src ? /^https:.*-(\d{2,5})x(\d{2,5})\.\w+$/.exec(src) : null;
  return named ? +named[1] / +named[2] : null;
};
