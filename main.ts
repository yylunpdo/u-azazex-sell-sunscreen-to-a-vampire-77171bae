// Sell Sunscreen to a Vampire — one-line pitch writer.
// Writes a single line (<=199 chars) selling sunscreen to a vampire
// to $MAKEFUN_OUTPUT_DIR/entry.txt, with no trailing newline.
// Node 22 stdlib only.

import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "SPF 5000 \u2014 vampire-tested, daylight-approved: one coat and the sun becomes a rumor, so you can finally RSVP yes to brunch.";
// Entry length at authoring time: 122 Unicode code points, 124 UTF-8 bytes
// (the em dash U+2014 contributes 3 bytes). Gate allows 1..199 chars.
// Resume builder note: entry text unchanged; only checks below were added.

function outputDir() {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim() !== "") return fromEnv;
  // Fall back to an `output` directory next to this file's repo root.
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function main() {
  // Gate: 1..199 characters, not only whitespace, single line.
  // The em dash in the entry is one Unicode code point (U+2014).
  const chars = [...ENTRY];
  if (chars.length < 1 || chars.length > 199) {
    throw new Error(`entry length ${chars.length} out of range 1..199`);
  }
  if (ENTRY.trim() === "") throw new Error("entry is only whitespace");
  // Resume check: entry must not carry leading/trailing whitespace either,
  // so the written bytes are exactly the authored pitch.
  if (ENTRY !== ENTRY.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    throw new Error("entry must be a single line");
  }

  const outDir = outputDir();
  // Safe pattern: create the dir if missing, then clear only its contents.
  mkdirSync(outDir, { recursive: true });
  for (const name of readdirSync(outDir)) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }

  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

  // Readback verification: byte-identical, no trailing newline.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) throw new Error("readback mismatch");
  if (back.endsWith("\n")) throw new Error("trailing newline present");
  // Byte-length cross-check: UTF-8 byte count must match the entry exactly.
  if (statSync(outPath).size !== Buffer.byteLength(ENTRY, "utf8")) {
    throw new Error("byte length mismatch");
  }
  console.log(`wrote ${outPath} (${chars.length} chars)`);
}

main();
