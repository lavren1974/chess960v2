// Copies the Stockfish WASM/JS assets from node_modules into public/stockfish/
// so they can be served as static files and loaded by a Web Worker.
//
// Run automatically via `postinstall`; safe to re-run idempotently.

import { mkdirSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(here, "..");
const srcDir = join(projectRoot, "node_modules", "stockfish", "bin");
const dstDir = join(projectRoot, "public", "stockfish");

const files = [
  "stockfish-19-lite-single.js",
  "stockfish-19-lite-single.wasm",
];

// Fail the installation if the package layout changes, instead of silently
// shipping a missing engine or keeping assets from a previous version.
for (const f of files) {
  if (!existsSync(join(srcDir, f))) {
    throw new Error(`[copy-stockfish] missing ${f} in node_modules/stockfish/bin/`);
  }
}

mkdirSync(dstDir, { recursive: true });

for (const f of files) {
  const src = join(srcDir, f);
  const dst = join(dstDir, f);
  // A package update can change bytes without changing the file size.
  copyFileSync(src, dst);
  console.log(`[copy-stockfish] copied ${f}`);
}
