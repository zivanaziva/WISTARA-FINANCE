import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keep = new Set(['index.html', 'vercel.json', 'package.json', 'package-lock.json', 'firestore.rules', '.gitignore', 'scripts']);
for (const name of await readdir(root)) if (!keep.has(name)) await rm(path.join(root, name), { recursive: true, force: true });
for (const name of await readdir(path.join(root, 'scripts'))) if (!['clean-legacy.mjs', 'build.mjs'].includes(name)) await rm(path.join(root, 'scripts', name), { recursive: true, force: true });
