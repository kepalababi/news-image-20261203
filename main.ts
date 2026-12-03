// news-image-20261203: the entry's program. It copies the front-page
// image that sits beside this file into the grader's output directory.
// No network, no clock, no randomness: every run writes the same bytes.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("./entry.png", import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUT = join(OUT_DIR, "entry.png");

const bytes = readFileSync(SRC);
if (bytes.length > 1_048_576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
}
if (!isPng(bytes)) throw new Error("entry.png is not a PNG file");
const { width, height } = pngSize(bytes);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, OUT);
const copied = readFileSync(OUT);
if (copied.length !== bytes.length || !copied.equals(bytes)) {
  throw new Error("copied entry.png does not match the source");
}
console.log(`wrote ${OUT} (${bytes.length} bytes, ${width}x${height})`);

// The PNG signature: 137 80 78 71 13 10 26 10.
function isPng(b: Buffer): boolean {
  return (
    b.length >= 8 &&
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
  );
}

// Width and height live in the IHDR chunk: bytes 16-19 and 20-23.
function pngSize(b: Buffer): { width: number; height: number } {
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
