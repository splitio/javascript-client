#!/usr/bin/env node
// Fails if a browser (UMD) bundle imports a Node-only module: node-fetch, https or process.
// A bare `process` global guarded by `typeof` is fine; only module imports and bundled node-fetch paths count.
const fs = require('fs');
const path = require('path');

const FORBIDDEN = ['node-fetch', 'https', 'process'];

const IMPORT_RE = /(?:require\s*\(|import\s*\(|\bfrom\s*|\bimport\s*)\s*["'](?:node:)?(node-fetch|https|process)["']/g;
const PATH_RE = /node_modules[\\/](node-fetch)[\\/]/g;

function findForbidden(source) {
  const found = [];
  for (const re of [IMPORT_RE, PATH_RE]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(source)) !== null) found.push({ module: m[1], index: m.index });
  }
  return found;
}

function checkFiles(files) {
  const out = [];
  for (const file of files) {
    for (const f of findForbidden(fs.readFileSync(file, 'utf8'))) out.push(Object.assign({ file }, f));
  }
  return out;
}

function expand(args) {
  return args.reduce((acc, arg) => {
    if (fs.statSync(arg).isDirectory()) {
      fs.readdirSync(arg).filter(n => n.endsWith('.js')).forEach(n => acc.push(path.join(arg, n)));
    } else acc.push(arg);
    return acc;
  }, []);
}

if (require.main === module) {
  const files = expand(process.argv.slice(2));
  if (!files.length) { console.error('check-forbidden-modules: no files given'); process.exit(2); }
  const found = checkFiles(files);
  if (found.length) {
    found.forEach(f => console.error('forbidden module "' + f.module + '" in ' + f.file));
    process.exit(1);
  }
  console.log('forbidden-modules: ok (' + files.length + ' file(s), none of ' + FORBIDDEN.join(', ') + ')');
}

module.exports = { findForbidden, checkFiles, FORBIDDEN };
