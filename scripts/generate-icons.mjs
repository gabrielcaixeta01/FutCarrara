// Gera os ícones do PWA a partir da arte de design/figurinhas/icone-app.jpeg.
// Uso: node scripts/generate-icons.mjs
// Requer sips (macOS); não adiciona dependência npm.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SOURCE = join(ROOT, 'design/figurinhas/icone-app.jpeg');
const OUTPUT = join(ROOT, 'public');

function resize(source, output, size) {
  execFileSync(
    'sips',
    ['--resampleHeightWidth', String(size), String(size), source, '--out', output],
    { stdio: 'ignore' },
  );
}

const targets = [
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
];

const tmp = mkdtempSync(join(tmpdir(), 'futcarrara-icons-'));
try {
  for (const { file, size } of targets) {
    const output = join(OUTPUT, file);
    resize(SOURCE, output, size);
    console.log(`public/${file} (${size}x${size})`);
  }

  const maskableContent = join(tmp, 'maskable-content.png');
  resize(SOURCE, maskableContent, 384);
  execFileSync(
    'sips',
    [
      '--padToHeightWidth',
      '512',
      '512',
      '--padColor',
      'F4ECD8',
      maskableContent,
      '--out',
      join(OUTPUT, 'icon-maskable-512.png'),
    ],
    { stdio: 'ignore' },
  );
  console.log('public/icon-maskable-512.png (512x512)');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
