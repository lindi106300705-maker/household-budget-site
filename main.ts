// Hearth & Ledger — the hand-in program (Node 22, standard library only).
// The site lives in app/ beside this file: plain static files a browser
// opens at app/index.html, no build step, nothing loaded over the network.
// This program hands it in: it copies app/ and screenshots/ to /output and
// writes /output/dossier.json, the summary the judge reads (the screenshots,
// the first load's files and bytes, and the site's own source), using the
// kit's vendored library. Leave vendor/makefun-frontend.ts as it is: the
// scorer requires dossier.json to be byte for byte what its own copy writes.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SHOT_BYTES = 262144;

function fail(message) {
  throw new Error('hearth-ledger: ' + message);
}

function checkShots(dir) {
  if (!existsSync(dir)) fail('screenshots/ is missing');
  const names = readdirSync(dir).filter(function (n) { return !n.startsWith('.'); }).sort();
  if (names.length < 3 || names.length > 4) {
    fail('screenshots/ must hold 3 or 4 images, found ' + names.length);
  }
  for (const name of names) {
    const bytes = statSync(join(dir, name)).size;
    if (bytes > MAX_SHOT_BYTES) fail('screenshot ' + name + ' is ' + bytes + ' bytes, over the 256 KiB cap');
  }
  return names;
}

function checkApp(dir) {
  // The scorer refuses an app over 993 files / 16 MiB, or an index.html
  // over 1 MiB, so refuse it here first, with the reason in plain words.
  let files = 0, bytes = 0;
  (function walk(d) {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      const s = statSync(p);
      if (s.isDirectory()) walk(p);
      else { files += 1; bytes += s.size; }
    }
  })(dir);
  if (files > 993) fail('app/ holds ' + files + ' files, over the 993 cap');
  if (bytes > 16777216) fail('app/ is ' + bytes + ' bytes, over the 16 MiB cap');
  const indexBytes = statSync(join(dir, 'index.html')).size;
  if (indexBytes > 1048576) fail('app/index.html is ' + indexBytes + ' bytes, over the 1 MiB cap');
  return { files, bytes };
}

const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');
const appTotals = checkApp(appDir);

const shots = checkShots(shotsDir);

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

const dossierBytes = statSync(join(outDir, 'dossier.json')).size;
if (dossierBytes > 1572864) fail('dossier.json is ' + dossierBytes + ' bytes, over the 1.5 MiB cap');

console.log('hearth-ledger: handed in ' + shots.length + ' screenshots (' + shots.join(', ') + ')');
console.log('hearth-ledger: app/ is ' + appTotals.files + ' files, ' + appTotals.bytes + ' bytes; dossier.json ' + dossierBytes + ' bytes');
