// news-image-20261205: "The World in One Day" — Saturday 5 December 2026.
//
// The entry is one original AI-generated editorial illustration (entry.png
// beside this file): a newspaper front page summing up the day's world news
// in six panels. This program copies it to /output/entry.png, verifies the
// copy byte-for-byte with SHA-256, and checks it against the competition
// gate limits (a whole PNG of at most 1 MiB and 1024 by 1024 pixels).
//
// Node 22, standard library only. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from "node:crypto";
import { copyFileSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const source = fileURLToPath(new URL("./entry.png", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

copyFileSync(source, target);

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

const sourceHash = sha256(source);
const targetHash = sha256(target);
if (sourceHash !== targetHash) {
  console.error(`sha256 mismatch: ${source} (${sourceHash}) != ${target} (${targetHash})`);
  process.exit(1);
}

const bytes = statSync(target).size;
if (bytes > MAX_BYTES) {
  console.error(`entry.png is ${bytes} bytes, over the ${MAX_BYTES} byte cap`);
  process.exit(1);
}

const head = readFileSync(target).subarray(0, 24);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMagic.every((v, i) => head[i] === v)) {
  console.error("entry.png is not a PNG (bad magic bytes)");
  process.exit(1);
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > MAX_WIDTH || height > MAX_HEIGHT) {
  console.error(`entry.png is ${width}x${height}, over the ${MAX_WIDTH}x${MAX_HEIGHT} cap`);
  process.exit(1);
}

console.log(`wrote ${target} (${bytes} bytes, ${width}x${height} pixels, sha256 ${targetHash})`);
