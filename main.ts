// Sell Sunscreen to a Vampire — one-line pitch writer.
// Writes a single line (<=199 chars) selling sunscreen to a vampire
// to $MAKEFUN_OUTPUT_DIR/entry.txt, with no trailing newline.
// Node 22 stdlib only.

import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "SPF 5000 \u2014 vampire-tested, daylight-approved: one coat and the sun becomes a rumor, so you can finally RSVP yes to brunch.";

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
  console.log(`wrote ${outPath} (${chars.length} chars)`);
}

main();
