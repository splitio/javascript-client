const tape = require('tape');
const path = require('path');
const { findForbidden, checkFiles } = require('./check-forbidden-modules');

const fx = name => path.join(__dirname, 'fixtures', name);

tape('forbidden-modules: bad bundle fixture fails and names every forbidden module', assert => {
  const found = checkFiles([fx('bad-bundle.js')]);
  assert.deepEqual(found.map(f => f.module).sort(), ['https', 'https', 'node-fetch', 'process']);
  assert.end();
});

tape('forbidden-modules: bundled node-fetch module path fails', assert => {
  assert.deepEqual(checkFiles([fx('bad-webpack-path.js')]).map(f => f.module), ['node-fetch']);
  assert.end();
});

tape('forbidden-modules: good bundle passes (guarded process global, URLs and comments are not imports)', assert => {
  assert.deepEqual(checkFiles([fx('good-bundle.js')]), []);
  assert.end();
});

tape('forbidden-modules: findForbidden handles ESM import forms', assert => {
  assert.deepEqual(findForbidden('import f from "node-fetch";').map(f => f.module), ['node-fetch']);
  assert.deepEqual(findForbidden('import("https")').map(f => f.module), ['https']);
  assert.deepEqual(findForbidden('require("https-proxy-agent")'), []);
  assert.end();
});

tape('forbidden-modules: CLI exits 1 on bad fixture and 0 on good one', assert => {
  const { spawnSync } = require('child_process');
  const run = f => spawnSync(process.execPath, [path.join(__dirname, 'check-forbidden-modules.js'), fx(f)], { encoding: 'utf8' });
  const bad = run('bad-bundle.js');
  assert.equal(bad.status, 1);
  assert.ok(/node-fetch/.test(bad.stderr));
  assert.equal(run('good-bundle.js').status, 0);
  assert.end();
});

tape('forbidden-modules: CLI directory expansion only scans .js files', assert => {
  const { spawnSync } = require('child_process');
  const fs = require('fs');
  const os = require('os');
  const cli = path.join(__dirname, 'check-forbidden-modules.js');
  const run = d => spawnSync(process.execPath, [cli, d], { encoding: 'utf8' });
  const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cfm-'));
  const dirs = [mk(), mk(), mk()];
  try {
    fs.writeFileSync(path.join(dirs[0], 'bad.js'), "require('node-fetch');");
    assert.equal(run(dirs[0]).status, 1, 'bad .js in dir fails');

    fs.writeFileSync(path.join(dirs[1], 'bad.txt'), "require('node-fetch');");
    fs.writeFileSync(path.join(dirs[1], 'bad.jsx'), "require('node-fetch');");
    fs.writeFileSync(path.join(dirs[1], 'good.js'), 'module.exports = 1;');
    assert.equal(run(dirs[1]).status, 0, 'non-.js files ignored');

    assert.equal(run(dirs[2]).status, 2, 'empty dir exits 2');
  } finally {
    dirs.forEach(d => fs.rmSync(d, { recursive: true, force: true }));
  }
  assert.end();
});
