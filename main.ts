// LETTER MARKET — main.ts (Node 22, standard library only).
// The program hands the game in: it copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts (the kit's dossier library).
// Grader: 1 CPU, 1024 MB, 10 s, read-only repo, writable /output.
// Never delete /output itself — on the grader it is a mount point;
// only create it and write inside it.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail fast, with a readable reason, when the game itself is missing:
// copying an empty directory would hand in a broken entry.
const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in.');
  process.exitCode = 1;
} else {
  handIn();
}

/** Copy the game + screenshots, then write the dossier. */
function handIn() {
  // The scorer's own caps (reference/gate.json): text_max_bytes shapes the
  // dossier text; the others refuse an entry the scorer would refuse.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };

  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }

  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    // A one-line receipt on stdout: what was handed in, so a local run
    // shows the result instead of silence.
    const gameFiles = countFiles(join(out, 'game'));
    const shots = existsSync(join(out, 'screenshots'))
      ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length
      : 0;
    console.log(`LETTER MARKET handed in: ${gameFiles} game files (${treeBytes(join(out, 'game'))} bytes), ${shots} screenshots, dossier.json (${dossier.length} bytes).`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

/** Plain-file count under `dir`, recursive — the receipt's game size. */
function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) n += countFiles(p);
    else if (entry.isFile()) n += 1;
  }
  return n;
}

// Keep the file tree's own size visible next to the count: game/ must stay
// small enough for the scorer's 48 MiB cap, so the receipt prints bytes too.
function treeBytes(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) n += treeBytes(p);
    else if (entry.isFile()) n += statSync(p).size;
  }
  return n;
}
