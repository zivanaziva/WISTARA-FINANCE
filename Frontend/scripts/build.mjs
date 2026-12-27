import { cp, mkdir, rm, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const repo = path.resolve(root, '..');
const dist = path.join(root, 'dist');

async function firstExisting(candidates, label) {
  for (const candidate of candidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {}
  }
  throw new Error(`Missing ${label}. Checked: ${candidates.join(', ')}`);
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const indexFile = await firstExisting(
  [path.join(root, 'index.html'), path.join(repo, 'index.html')],
  'index.html'
);
const configFile = await firstExisting(
  [path.join(root, 'vercel.json'), path.join(repo, 'vercel.json')],
  'vercel.json'
);
const manifestFile = await firstExisting(
  [path.join(root, 'manifest.webmanifest'), path.join(repo, 'manifest.webmanifest')],
  'manifest.webmanifest'
);
const swFile = await firstExisting(
  [path.join(root, 'sw.js'), path.join(repo, 'sw.js')],
  'sw.js'
);
const iconsDir = await firstExisting(
  [path.join(root, 'icons'), path.join(repo, 'icons')],
  'icons directory'
);

await cp(indexFile, path.join(dist, 'index.html'));
await cp(configFile, path.join(dist, 'vercel.json'));
await cp(manifestFile, path.join(dist, 'manifest.webmanifest'));
await cp(swFile, path.join(dist, 'sw.js'));
await cp(iconsDir, path.join(dist, 'icons'), { recursive: true });

const telegramDir = await firstExisting(
  [path.join(root, 'telegram'), path.join(repo, 'telegram')],
  'Telegram Mini App directory'
);
await cp(telegramDir, path.join(dist, 'telegram'), { recursive: true });

const quickDir = await firstExisting(
  [path.join(root, 'quick'), path.join(repo, 'quick')],
  'WISTARA QUICK directory'
);
await cp(quickDir, path.join(dist, 'quick'), { recursive: true });

console.log('WISTARA FINANCE static build completed, including /telegram and /quick.');
