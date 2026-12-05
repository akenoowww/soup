/**
 * Copies runtime data files + font license into dist/ and creates a
 * deterministic root-level dist.zip with index.html directly at archive root.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const DATA = path.join(ROOT, 'data');
const ZIP_OUT = path.join(ROOT, 'dist.zip');

if (!existsSync(path.join(DIST, 'index.html'))) {
  throw new Error('dist/index.html not found. Run vite build first.');
}

// 1. Copy site.json and images/ next to index.html
cpSync(path.join(DATA, 'site.json'), path.join(DIST, 'site.json'));
const imagesDir = path.join(DATA, 'images');
if (existsSync(imagesDir)) {
  cpSync(imagesDir, path.join(DIST, 'images'), { recursive: true });
}

// 2. Include bundled font SIL OFL 1.1 license inside dist/
const geistLicense = path.join(ROOT, 'node_modules', '@fontsource-variable', 'geist', 'LICENSE');
if (existsSync(geistLicense)) {
  mkdirSync(path.join(DIST, 'licenses'), { recursive: true });
  cpSync(geistLicense, path.join(DIST, 'licenses', 'GEIST-OFL.txt'));
}

// 3. Collect all dist files deterministically in sorted POSIX order
function walk(dir, base = '') {
  const entries = readdirSync(dir).sort();
  const files = [];
  for (const name of entries) {
    if (name.startsWith('.')) continue;
    const abs = path.join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    const st = statSync(abs);
    if (st.isDirectory()) {
      files.push(...walk(abs, rel));
    } else if (st.isFile()) {
      files.push({ abs, rel, size: st.size });
    }
  }
  return files;
}

const files = walk(DIST);
const zipInput = {};
let totalUncompressed = 0;
let firstLoadBytes = 0;

for (const file of files) {
  const bytes = readFileSync(file.abs);
  totalUncompressed += bytes.byteLength;

  // Estimate uncompressed first-load home page payload (excluding data images & unused font subsets)
  const isFirstLoad =
    file.rel === 'index.html' ||
    file.rel === 'site.json' ||
    (file.rel.startsWith('assets/') &&
      (file.rel.endsWith('.js') ||
        file.rel.endsWith('.css') ||
        (file.rel.endsWith('.woff2') &&
          file.rel.includes('latin-wght-normal') &&
          !file.rel.includes('latin-ext'))));
  if (isFirstLoad) {
    firstLoadBytes += bytes.byteLength;
  }

  zipInput[file.rel] = [
    bytes,
    {
      level: 9,
      mtime: new Date(Date.UTC(1980, 0, 1, 0, 0, 0)),
    },
  ];
}

const zipped = zipSync(zipInput);
writeFileSync(ZIP_OUT, zipped);

const totalMB = totalUncompressed / (1024 * 1024);
const firstLoadKB = firstLoadBytes / 1024;
const zipKB = zipped.byteLength / 1024;

console.log(`Built dist/ (${files.length} files, ${totalMB.toFixed(2)} MB uncompressed)`);
console.log(`First-load home payload (uncompressed): ${firstLoadKB.toFixed(1)} KB / 1500 KB limit`);
console.log(`Packed dist.zip (${zipKB.toFixed(1)} KB) with index.html at root`);

if (totalMB > 15) {
  throw new Error(`dist/ exceeds 15 MB limit (${totalMB.toFixed(2)} MB)`);
}
if (firstLoadKB > 1500) {
  throw new Error(`First load exceeds 1500 KB limit (${firstLoadKB.toFixed(1)} KB)`);
}
