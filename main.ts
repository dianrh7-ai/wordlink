// WordLink — entrypoint for the make.fun word-game bounty.
//
// The game itself is plain static files in game/ next to this file, with
// its screenshots in screenshots/. This program hands the entry in: it
// copies both folders into the output folder, then asks the vendored
// make.fun library to summarise that folder as a dossier
// (makefun/dossier/v1) and writes the result out as dossier.json.
//
// Run it with Node 22, standard library only, no install and no flags:
//
//   node main.ts
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts   (otherwise /output is used)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The gate's caps for this bounty, as the scorer applies them. Only the
// text cap shapes the dossier's bytes; the rest only refuse an entry
// that is past them, so passing them here fails exactly where the
// scorer would.
const CAPS = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
};

// Where this file lives: the entry's own folder, game/ beside it.
const entryDir = fileURLToPath(new URL('.', import.meta.url));

// Where the handed-in copy goes: the environment's folder, or /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const gameDir = join(entryDir, 'game');
if (!existsSync(gameDir)) {
  fail('game/: no such directory: a game is a directory of static files, its index.html at its root');
}

// Lay out the handed-in copy first: buildDossier reads the game and its
// screenshots from the output folder, not from the entry folder.
mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
const shotsDir = join(entryDir, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
}

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, CAPS);
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
}

writeFileSync(join(outDir, 'dossier.json'), dossier);
