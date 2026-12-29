"use client";

/**
 * Photo and film uploads from the admin portal, into the store's public "product-images" storage (admins only may
 * write there). A photo is made smaller in the browser first, so a 12 MB phone photo does not slow the website, and its
 * size is written into its name, which tells the website its shape before it loads (lib/images.ts).
 */
import { msg, sb } from "./admin";

const BUCKET = "product-images";
const MAX_SIDE = 2400;
const FILM_MB = 50;

export interface Uploaded { url: string; width: number; height: number; /** the average colour along its edges, #rrggbb */ color: string }

const stamp = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

async function put(path: string, body: Blob, type: string): Promise<string> {
  const storage = (await sb()).storage.from(BUCKET);
  const { error } = await storage.upload(path, body, { contentType: type, cacheControl: "31536000", upsert: false });
  if (error) throw msg(error, "The upload did not finish. Check your internet and try again.");
  return storage.getPublicUrl(path).data.publicUrl;
}

const toBlob = (c: HTMLCanvasElement, type: string) => new Promise<Blob | null>((done) => c.toBlob(done, type, 0.9));

/** WebP, or JPEG in a browser that cannot write WebP (Safari hands back a PNG instead). */
async function encode(c: HTMLCanvasElement): Promise<{ blob: Blob; ext: string }> {
  const webp = await toBlob(c, "image/webp");
  if (webp?.type === "image/webp") return { blob: webp, ext: "webp" };
  const jpeg = await toBlob(c, "image/jpeg");
  if (!jpeg) throw new Error("This browser could not prepare the photo. Try Chrome or Edge.");
  return { blob: jpeg, ext: "jpg" };
}

function draw(source: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fbf7f0"; // a see-through picture stands on the website's own paper colour
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);
  return c;
}

function edges(source: CanvasImageSource): string {
  const n = 48;
  const { data } = draw(source, n, n).getContext("2d")!.getImageData(0, 0, n, n);
  const sum = [0, 0, 0];
  let count = 0;
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      if (x > 2 && x < n - 3 && y > 2) continue; // the left, right and top edges: a floor or shadow at the foot is not the backdrop
      const i = (y * n + x) * 4;
      for (let k = 0; k < 3; k += 1) sum[k] += data[i + k];
      count += 1;
    }
  }
  return "#" + sum.map((v) => Math.round(v / count).toString(16).padStart(2, "0")).join("");
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => done(img);
    img.onerror = () => fail(new Error("This file could not be opened as a photo. Use a JPG, PNG or WebP."));
    img.src = src;
  });

/** The colour at the edges of a picture already on the website, or null if it cannot be read. */
export async function edgeColor(src: string): Promise<string | null> {
  try {
    return edges(await loadImage(src));
  } catch {
    return null;
  }
}

/** Uploads a photo. `folder` only keeps the storage tidy ("products", "home"…). */
export async function uploadPhoto(file: File, folder: string): Promise<Uploaded> {
  if (/\.(heic|heif)$/i.test(file.name) || /hei[cf]/i.test(file.type)) {
    throw new Error("This is an iPhone HEIC photo, which browsers cannot show. Send it as a JPG (iPhone: Settings, Camera, Formats, Most Compatible).");
  }
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo (JPG, PNG or WebP).");
  const local = URL.createObjectURL(file);
  try {
    const img = await loadImage(local);
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * k));
    const height = Math.max(1, Math.round(img.naturalHeight * k));
    const { blob, ext } = await encode(draw(img, width, height));
    const url = await put(`web/${folder}/${stamp()}-${width}x${height}.${ext}`, blob, blob.type);
    return { url, width, height, color: edges(img) };
  } finally {
    URL.revokeObjectURL(local);
  }
}

/** Uploads a film with its first good frame beside it, which the website shows until the film plays (see posterFor). */
export async function uploadFilm(file: File): Promise<string> {
  if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error("Please choose an MP4 film. An iPhone .MOV must be saved as MP4 first.");
  if (file.size > FILM_MB * 1024 * 1024) throw new Error(`This film is ${Math.round(file.size / 1024 / 1024)} MB. Please keep it under ${FILM_MB} MB.`);
  const local = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const frame = await new Promise<HTMLCanvasElement>((done, fail) => {
      const no = () => fail(new Error("This film cannot be played in a browser. Save it as an MP4 (H.264) and try again."));
      const timer = setTimeout(no, 20_000);
      video.onerror = () => { clearTimeout(timer); no(); };
      video.onloadeddata = () => { video.currentTime = Math.min(0.5, (video.duration || 1) / 2); };
      video.onseeked = () => {
        clearTimeout(timer);
        if (!video.videoWidth) return no();
        const k = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
        done(draw(video, Math.round(video.videoWidth * k), Math.round(video.videoHeight * k)));
      };
      video.src = local;
    });
    const name = `web/films/${stamp()}`;
    const { blob } = await encode(frame);
    await put(`${name}.webp`, blob, blob.type); // posterFor() looks for ".webp"; the browser goes by the type
    return await put(`${name}.${file.type === "video/webm" ? "webm" : "mp4"}`, file, file.type);
  } finally {
    URL.revokeObjectURL(local);
  }
}
