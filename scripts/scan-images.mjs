// Lists the images present under public/images (and the film posters in public/videos), with
// their width and height, so <SmartImage> only requests files that exist and frames can take a
// picture's own shape instead of cropping it. Runs before `dev` and `build`.
// The sizes are read from the file headers (WebP, PNG, JPEG), so no image library is needed.
import { readdirSync, statSync, writeFileSync, existsSync, openSync, readSync, closeSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = join(process.cwd(), "public");

/** The first bytes of a file: enough for any of the headers read below. */
function head(path, n = 64 * 1024) {
  const fd = openSync(path, "r");
  const buf = Buffer.alloc(n);
  const got = readSync(fd, buf, 0, n, 0);
  closeSync(fd);
  return buf.subarray(0, got);
}

/** [width, height] from a WebP, PNG or JPEG header, or null. */
function size(path) {
  const b = head(path);
  // WebP: RIFF....WEBP, then a VP8X (extended), VP8 (lossy) or VP8L (lossless) chunk
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (chunk === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (chunk === "VP8L") {
      const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]];
      return [1 + (((b1 & 0x3f) << 8) | b0), 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6))];
    }
    return null;
  }
  // PNG: the IHDR chunk follows the 8-byte signature
  if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  // JPEG: walk the markers to the first start-of-frame
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

const out = {};
const walk = (d) => {
  if (!existsSync(d)) return;
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(png|jpe?g|webp|avif)$/i.test(f)) out["/" + relative(root, p).split(sep).join("/")] = size(p);
  }
};
walk(join(root, "images"));
walk(join(root, "videos"));
const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
// one picture a line: "/images/…": [width, height]
const json = `{\n${Object.entries(sorted).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`;
writeFileSync(join(process.cwd(), "src/lib/data/available-images.json"), json);
const unknown = Object.values(sorted).filter((v) => !v).length;
console.log(`scan-images: ${Object.keys(sorted).length} image(s) available${unknown ? `, ${unknown} without a readable size` : ""}`);
