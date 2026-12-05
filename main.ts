// main.ts — hand-in script for the MISPRINT! make.fun entry.
// Job: copy the finished game and its screenshots into the output
// directory, then build dossier.json with the house library so the
// grader can judge the entry from screenshots + source outline.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(sourceName: string): boolean {
  const source = join(repoDir, sourceName);
  if (!existsSync(source)) return false;
  cpSync(source, join(out, sourceName), { recursive: true });
  return true;
}

const REQUIRED_SCREENSHOTS = ["1-cover.jpg", "2-gameplay.jpg", "3-rush.jpg", "4-press.jpg"];

function missingScreenshots(): string[] {
  const shotsDir = join(repoDir, "screenshots");
  return REQUIRED_SCREENSHOTS.filter((name) => !existsSync(join(shotsDir, name)));
}

try {
  const missing = missingScreenshots();
  if (missing.length > 0) {
    console.error(
      "MISPRINT! hand-in refused: the dossier needs all four screenshots, but these are missing:\n" +
        missing.map((name) => `  - screenshots/${name}`).join("\n") +
        "\nCapture them (see shots.json), then run the hand-in again.",
    );
    process.exitCode = 1;
  } else {
    mkdirSync(out, { recursive: true });
    const gameCopied = copyInto("game");
    const shotsCopied = copyInto("screenshots");
    if (!gameCopied || !shotsCopied) {
      console.error("MISPRINT! hand-in refused: game/ or screenshots/ could not be copied into the output directory.");
      process.exitCode = 1;
    } else {
      const dossier = buildDossier(out, caps);
      writeFileSync(join(out, "dossier.json"), dossier);
      console.log(`MISPRINT! hand-in complete: game + ${REQUIRED_SCREENSHOTS.length} screenshots packed, dossier.json written to ${out}`);
    }
  }
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
  } else {
    console.error(err instanceof Error ? err.message : String(err));
  }
  process.exitCode = 1;
}
