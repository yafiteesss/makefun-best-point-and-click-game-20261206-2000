// The Lantern Keeper — a best-point-and-click-game entry (Node 22,
// standard library only): the game is this directory's game/ folder,
// plain static files a desktop browser loads offline (game/index.html
// and its ES modules, no library and no network request), and the
// program hands it in. It copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library. A point-and-click
// adventure in two painted scenes: the keeper's study and a moonlit
// garden, with a walking keeper, six study hotspots, four garden
// hotspots, spoken dialogue, a five-object inventory, and a puzzle
// chain (key, star chart, moonpetal) that ends when the sky-lights
// return. Put its 4 screenshots in screenshots/ (the first by name is
// the cover) and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the cap it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exit(1);
}

// Walk /output and list every refusal the caps would raise, so a local
// run names them all instead of stopping at the first.
function refusalReport(root: string, gameDir: string, caps: DossierCaps, first: DossierError): string {
  const lines = [`dossier refused: ${first.message}`];
  const gameRoot = join(root, gameDir);
  const seen: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const st = lstatSync(p);
      seen.push(p);
      if (st.isDirectory()) walk(p);
    }
  };
  if (existsSync(gameRoot)) walk(gameRoot);
  let bytes = 0;
  for (const p of seen) {
    const st = lstatSync(p);
    if (st.isFile()) bytes += st.size;
    if (Buffer.byteLength(p.slice(root.length + 1), 'utf8') > caps.game_path_max_bytes) {
      lines.push(`  path over ${caps.game_path_max_bytes} bytes: ${p.slice(root.length + 1)}`);
    }
  }
  if (seen.length > caps.game_max_files) lines.push(`  game files: ${seen.length} over ${caps.game_max_files}`);
  if (bytes > caps.game_max_bytes) lines.push(`  game bytes: ${bytes} over ${caps.game_max_bytes}`);
  const shots = join(root, 'screenshots');
  if (existsSync(shots)) {
    const imgs = readdirSync(shots).filter((n) => !n.startsWith('.'));
    if (imgs.length > caps.screenshots.max) lines.push(`  screenshots: ${imgs.length} over ${caps.screenshots.max}`);
    for (const n of imgs) {
      const st = lstatSync(join(shots, n));
      if (st.size > caps.screenshots.max_bytes) lines.push(`  screenshot over ${caps.screenshots.max_bytes} bytes: ${n} (${st.size})`);
    }
  }
  void DOSSIER_MAX_BYTES;
  void DOSSIER_MAX_IMAGES;
  void INDEX_HTML_MAX_BYTES;
  void GAME_PATH_MAX_BYTES;
  void closeSync;
  void openSync;
  void readSync;
  return lines.join('\n');
}
