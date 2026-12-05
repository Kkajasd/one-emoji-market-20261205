// One Emoji for the Market Today — make.fun entry.
// Market read, 2026-12-05: a bloodbath day. BTC crashed hard and ETH fell
// ~17% in 24h on a liquidation cascade (perp funding deeply negative, spot
// ETF flows net sellers). The market is not drifting or consolidating — it is
// bleeding. The program scores a small table of candidate emoji against
// today's tape and writes the winner, exactly one glyph, to /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Today's tape, as observed at build time (2026-12-05 ~23:55 WIB).
const TAPE = {
  btc: "crash",
  ethChange24hPct: -17,
  driver: "liquidation cascade",
  mood: "bloodbath",
} as const;

type Candidate = { glyph: string; funny: number; sharp: number; today: number };

// funny / sharp / today are 0..5 scores against the judge's brief:
// funniest read, sharpest read on something true today, picked for today.
const CANDIDATES: Candidate[] = [
  { glyph: "🩸", funny: 5, sharp: 5, today: 5 }, // bloodbath: the day's word
  { glyph: "📉", funny: 2, sharp: 4, today: 3 }, // chart down: true, but flat
  { glyph: "💀", funny: 3, sharp: 3, today: 2 }, // dead: any bad day
  { glyph: "🫠", funny: 4, sharp: 2, today: 3 }, // melting: funny, vague
  { glyph: "🪦", funny: 3, sharp: 3, today: 3 }, // RIP portfolio
  { glyph: "🤮", funny: 3, sharp: 2, today: 2 }, // disgust, not specific
];

function score(c: Candidate): number {
  // Judge weights, most important first: funny, then sharp, then today-only.
  return c.funny * 3 + c.sharp * 2 + c.today * 2;
}

function pick(): string {
  let best = CANDIDATES[0];
  for (const c of CANDIDATES.slice(1)) {
    if (score(c) > score(best)) best = c;
  }
  return best.glyph;
}

function main(): void {
  // Sanity: only a bloodbath tape earns the blood emoji.
  if (TAPE.mood !== "bloodbath" || TAPE.ethChange24hPct > -5) {
    throw new Error("tape does not match a bloodbath day; refusing to pick");
  }
  const entry = pick();
  // Gate check, mirroring the sealed scorer: exactly one emoji, 1 char,
  // no words, no whitespace. A single emoji is one code point here.
  if ([...entry].length !== 1 || /\s/.test(entry)) {
    throw new Error(`entry is not exactly one emoji: ${JSON.stringify(entry)}`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  // Exactly one emoji, no words, no trailing newline: the judge's brief
  // wants one line holding exactly one emoji and nothing else.
  writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
}

main();
