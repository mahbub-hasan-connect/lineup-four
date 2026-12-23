import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const kept = [...read('sw.js').match(/const FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

test('every file kept for offline play exists', () => {
  for (const file of kept) assert.ok(existsSync(new URL(file, root)), file);
});

/** Follow the links from the page to every style, font and script it uses. */
function needed(path, found = new Set()) {
  if (found.has(path)) return found;
  found.add(path);
  if (!/\.(html|css|js)$/.test(path)) return found;
  const links = {
    html: /(?:href|src)="([^"#]+\.\w+)"/g,
    css: /url\("([^"]+)"\)/g,
    js: /(?:from |new URL\()'(\.[^']+)'/g,
  }[path.split('.').pop()];
  for (const [, link] of read(path).matchAll(links)) {
    needed(new URL(link, new URL(path, root)).href.slice(root.href.length), found);
  }
  return found;
}

test('every file the game needs is kept for offline play', () => {
  const files = needed('index.html');
  files.delete('index.html'); // kept as './'
  assert.ok(files.size > 15);
  for (const file of files) assert.ok(kept.includes(file), file);
});

test('the pictures named in the manifest exist', () => {
  const { icons, screenshots } = JSON.parse(read('manifest.webmanifest'));
  for (const { src } of [...icons, ...screenshots]) assert.ok(existsSync(new URL(src, root)), src);
});
