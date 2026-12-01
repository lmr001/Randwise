import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
const files = await readdir(dist, { recursive: true, withFileTypes: true });
const urls = files.filter(file => file.isFile() && !['service-worker.js', '_headers'].includes(file.name))
  .map(file => '/' + relative(fileURLToPath(dist), join(file.parentPath, file.name)).split(sep).join('/'))
  .sort();
const hash = createHash('sha256').update(template);

for (const path of urls) {
  hash.update(path).update(await readFile(new URL(path.slice(1), dist)));
}

const shell = { cacheName: `randwise-shell-${hash.digest('hex').slice(0, 16)}`, urls: ['/', ...urls] };
await writeFile(new URL('service-worker.js', dist), template.replace('/* app shell */ null', JSON.stringify(shell)));
