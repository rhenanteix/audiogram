import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Run after build:site. Catch missing docs artifacts and broken static URLs
// before a deployment can silently fall back to the application's login page.
const root = fileURLToPath(new URL('../frontend/dist/', import.meta.url));
const docs = path.join(root, 'docs');
assert.ok(existsSync(path.join(docs, 'index.html')), 'Missing documentation home');
assert.ok(existsSync(path.join(docs, '404.html')), 'Missing documentation 404');
const files = readdirSync(docs, { recursive: true }).filter(file => file.endsWith('.html'));
let links = 0;
for (const file of files) {
  const html = readFileSync(path.join(docs, file), 'utf8');
  for (const match of html.matchAll(/(?:href|src)="(\/docs\/[^"?#]*)(?:[?#][^"]*)?"/g)) {
    const url = decodeURIComponent(match[1]);
    const target = path.join(root, url);
    assert.ok(existsSync(target), `${file}: missing ${url}`);
    if (statSync(target).isDirectory()) {
      assert.ok(existsSync(path.join(target, 'index.html')), `${file}: missing index for ${url}`);
    }
    links++;
  }
}
for (const excluded of ['prontuarios', 'HISTORICO_COMPLETO', 'CONTROLE_ACESSO']) {
  assert.ok(!files.some(file => file.includes(excluded)), `Internal content published: ${excluded}`);
}
assert.match(readFileSync(path.join(docs, 'index.html'), 'utf8'), /Sua clínica/);
console.log(`Documentation verified: ${files.length} HTML pages and ${links} internal links/assets.`);
