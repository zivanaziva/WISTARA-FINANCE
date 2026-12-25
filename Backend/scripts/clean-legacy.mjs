import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keep = new Set(['package.json', 'src', 'scripts']);
for (const name of await readdir(root)) if (!keep.has(name)) await rm(path.join(root, name), { recursive: true, force: true });
const src = path.join(root, 'src');
for (const name of await readdir(src)) if (name !== 'health.js') await rm(path.join(src, name), { recursive: true, force: true });
for (const name of await readdir(path.join(root, 'scripts'))) if (name !== 'clean-legacy.mjs') await rm(path.join(root, 'scripts', name), { recursive: true, force: true });
