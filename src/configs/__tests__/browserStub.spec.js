import tape from 'tape';
import { ConfigsClient } from '../browser';

tape('configs/browser: ConfigsClient stub throws a Node-only error', assert => {
  assert.equal(typeof ConfigsClient, 'function');
  assert.throws(() => ConfigsClient(), /ConfigsClient is Node-only/);
  assert.throws(() => new ConfigsClient({}), /ConfigsClient is Node-only/);
  assert.end();
});

const fs = require('fs');
const path = require('path');

const configsDir = path.resolve(__dirname, '..');

tape('configs/package.json: browser field resolves to the existing browser.js stub', assert => {
  const pkg = JSON.parse(fs.readFileSync(path.join(configsDir, 'package.json'), 'utf8'));
  const resolved = path.resolve(configsDir, pkg.browser);
  assert.ok(fs.existsSync(resolved), 'browser entry exists');
  assert.equal(resolved, path.join(configsDir, 'browser.js'));
  assert.end();
});

tape('configs/browser.js: does not import @splitsoftware/configs or node-fetch', assert => {
  const src = fs.readFileSync(path.join(configsDir, 'browser.js'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  assert.notOk(/@splitsoftware\/configs/.test(src), 'no @splitsoftware/configs');
  assert.notOk(/node-fetch/.test(src), 'no node-fetch');
  assert.end();
});

tape('configs/browser: thrown error is exactly an Error, not a subclass', assert => {
  let err;
  try { ConfigsClient(); } catch (e) { err = e; }
  assert.ok(err, 'threw');
  assert.equal(err.constructor, Error);
  assert.notOk(err instanceof TypeError);
  assert.equal(err.message, 'ConfigsClient is Node-only');
  assert.end();
});
