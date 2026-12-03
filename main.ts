// The Most Honest Warning Label for Humans — make.fun entry.
// The entry is one warning label for the box of a human being: a single
// line of plain text, at most 25 words, funny and painfully accurate.
//
// The label: everyone has done this. You open the fridge, stare at the
// same shelves, close it, and come back five minutes later as if the
// contents might have changed in the meantime. It reads exactly like a
// real warning label ("WARNING: This human will ..."), names a truth
// almost anyone recognises in themselves, and lands on understatement
// ("as if something changed") rather than shock.
//
// This program validates the line against the sealed gate (1..180 UTF-8
// characters, not only whitespace, a single line, at most 25 words, plain
// text with no formatting marks), writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), then reads it
// back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "WARNING: This human will open the fridge, stare inside, close it, and return five minutes later as if something changed.";

// The sealed gate from the competition kit: 1 to 180 characters,
// at most 25 words, one line.
const MAX_CHARS = 180;
const MAX_WORDS = 25;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const words = text.trim().split(/\s+/);
  if (words.length > MAX_WORDS) {
    throw new Error(
      `entry must be at most ${MAX_WORDS} words, got ${words.length}`,
    );
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
  // Plain text only: no markdown, quotes-as-formatting, or stray symbols
  // a judge could read as notes rather than the label itself.
  if (/[*_`#>|\\]/.test(text)) {
    throw new Error("entry must be plain text with no formatting marks");
  }
  // It must read as a warning label.
  if (!/^WARNING:/.test(text)) {
    throw new Error("entry must start with WARNING:");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  console.log(
    `wrote ${[...ENTRY].length} characters, ${ENTRY.trim().split(/\s+/).length} words to ${outPath}`,
  );
}

main();
