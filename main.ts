// Almost Twins, handed in. The game itself is the static site under game/
// (index.html plus its ES modules, no library, no network request); this
// program copies game/ and screenshots/ beside itself into the output
// directory and writes dossier.json there with the vendored make.fun
// library, so the judge reads the same summary every run produces.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in for
// the output mount outside the sandbox:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it by serving game/ with any static file server, for example:
//   python3 -m http.server --directory game 8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces, mirrored here so a local run refuses the
// same entries the server would: at most four screenshots of 256 KiB, a
// game tree within 993 entries and 48 MiB, paths within 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function treeBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? treeBytes(path) : statSync(path).size;
  }
  return total;
}

// Pinned shape of the finished entry, checked before anything is copied:
// if a game file changes size or a screenshot goes missing, this refuses
// loudly instead of handing in a quietly different game than the one the
// screenshots show. Update the pin in the same commit as any game change.
const PINNED_GAME_BYTES = 53513;
const PINNED_SCREENSHOTS = 4;

function verifyPinned(): void {
  const gameBytes = treeBytes(join(here, 'game'));
  if (gameBytes !== PINNED_GAME_BYTES) {
    throw new Error(`almost-twins: game/ is ${gameBytes} bytes, pinned ${PINNED_GAME_BYTES}`);
  }
  const shots = readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'));
  if (shots.length !== PINNED_SCREENSHOTS) {
    throw new Error(`almost-twins: ${shots.length} screenshots, pinned ${PINNED_SCREENSHOTS}`);
  }
  for (const name of shots) {
    const size = statSync(join(here, 'screenshots', name)).size;
    if (size > caps.screenshots!.max_bytes) {
      throw new Error(`almost-twins: screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
    }
  }
}

function handIn(): void {
  verifyPinned();
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  console.log(`almost-twins: game ${treeBytes(join(out, 'game'))} bytes, ${shots.length} screenshots`);
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('almost-twins: dossier.json written');
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`almost-twins: dossier refused: ${err.message}`);
    process.exitCode = 1;
  }
}

handIn();
