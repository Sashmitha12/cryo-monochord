'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');

// 1. Verify all local href/src references in index.html exist on disk
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const refRegex = /(?:href|src)="([^"]+)"/g;
let match;
let checkedRefs = 0;

while ((match = refRegex.exec(html)) !== null) {
  const ref = match[1];
  if (ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('#')) {
    continue;
  }
  const fullPath = path.join(rootDir, ref.split('?')[0]);
  assert.ok(fs.existsSync(fullPath), `Missing local asset referenced in index.html: ${ref}`);
  checkedRefs += 1;
}
assert.ok(checkedRefs >= 5, `Expected at least 5 local assets in index.html, found ${checkedRefs}`);

// 2. Verify all JS files parse cleanly without syntax errors
const jsDirs = ['src', 'tests'];
let checkedScripts = 0;
for (const dir of jsDirs) {
  const fullDir = path.join(rootDir, dir);
  for (const file of fs.readdirSync(fullDir)) {
    if (!file.endsWith('.js')) continue;
    const code = fs.readFileSync(path.join(fullDir, file), 'utf8');
    new vm.Script(code, { filename: path.join(dir, file) });
    checkedScripts += 1;
  }
}

console.log(`Asset & syntax check passed (${checkedRefs} HTML refs, ${checkedScripts} JS files).`);
