// Dompet Keluarga — program penyerahan entri make.fun.
//
// Menyalin app/ dan screenshots/ dari repositori ini ke direktori keluaran
// lalu menulis dossier.json memakai buildDossier dari vendor/makefun-frontend.ts.
// Hanya pustaka standar Node; tanpa jaringan, tanpa langkah build.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyTree(name: string): void {
  const source = join(repoRoot, name);
  const target = join(outDir, name);
  if (!existsSync(source)) {
    throw new Error('missing source directory: ' + name);
  }
  cpSync(source, target, { recursive: true });
}

// Hitung berkas dan byte di bawah sebuah direktori, untuk ringkasan akhir.
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

function handIn(): void {
  if (existsSync(outDir)) {
    rmSync(outDir, { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });
  copyTree('app');
  copyTree('screenshots');
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  // Pastikan yang tertulis adalah persis yang ditulis buildDossier.
  const written = readFileSync(dossierPath);
  if (!written.equals(Buffer.from(dossier))) {
    throw new Error('dossier.json does not match buildDossier output');
  }
  // Keluaran belum lengkap tanpa halaman utama dan dossiernya.
  for (const needed of ['app/index.html', 'dossier.json']) {
    if (!existsSync(join(outDir, needed))) {
      throw new Error('missing output file: ' + needed);
    }
  }
  const app = countTree(join(outDir, 'app'));
  const shots = countTree(join(outDir, 'screenshots'));
  console.log(`wrote ${outDir}: app ${app.files} files, ${app.bytes} bytes; ` +
    `screenshots ${shots.files} files, ${shots.bytes} bytes; ` +
    `dossier.json ${written.length} bytes`);
}

handIn();
