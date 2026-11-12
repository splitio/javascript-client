import tape from 'tape';
import { createConfigsClient, whenReady } from '../helpersCore';
import * as index from '../../index';

function recorder() {
  const calls = [];
  const impl = settings => { calls.push(settings); return { impl: true }; };
  return { impl, calls };
}
const fakeFactory = (settings = {}) => ({ settings: { core: { authorizationKey: 'KEY' }, ...settings } });

tape('helpers: index exports createConfigsClient and whenReady', assert => {
  assert.equal(typeof index.createConfigsClient, 'function');
  assert.equal(typeof index.whenReady, 'function');
  assert.equal(typeof index.SplitFactory, 'function');
  assert.equal(typeof index.ConfigsClient, 'function');
  assert.end();
});

tape('createConfigsClient: passes factory sdkKey, returns impl result, no options needed', assert => {
  const { impl, calls } = recorder();
  const res = createConfigsClient(impl, fakeFactory());
  assert.deepEqual(res, { impl: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].sdkKey, 'KEY');
  assert.notOk('logLevel' in calls[0]);
  assert.notOk('requestOptions' in calls[0]);
  assert.end();
});

tape('createConfigsClient: logLevel derived from factory debug', assert => {
  const table = [
    [true, 'debug'], ['ERROR', 'error'], ['WARN', 'warn'], ['INFO', 'info'], ['DEBUG', 'debug'],
    ['NONE', undefined], [false, undefined], [{ debug() {} }, undefined], [undefined, undefined]
  ];
  table.forEach(([debug, expected]) => {
    const { impl, calls } = recorder();
    createConfigsClient(impl, fakeFactory({ debug }));
    assert.equal(calls[0].logLevel, expected, `debug ${JSON.stringify(debug)} -> ${expected}`);
    assert.equal('logLevel' in calls[0], expected !== undefined, 'omitted when no mapping');
  });
  assert.end();
});

tape('createConfigsClient: explicit options win; requestOptions from factory sync', assert => {
  let r = recorder();
  createConfigsClient(r.impl, fakeFactory({ debug: 'ERROR' }), { logLevel: 'info' });
  assert.equal(r.calls[0].logLevel, 'info');

  const agent = {};
  r = recorder();
  createConfigsClient(r.impl, fakeFactory({ sync: { requestOptions: { agent } } }));
  assert.equal(r.calls[0].requestOptions.agent, agent);

  const own = { agent: {} };
  r = recorder();
  createConfigsClient(r.impl, fakeFactory({ sync: { requestOptions: { agent } } }), { requestOptions: own });
  assert.equal(r.calls[0].requestOptions, own);

  r = recorder();
  createConfigsClient(r.impl, fakeFactory({ sync: {} }));
  assert.notOk('requestOptions' in r.calls[0]);
  assert.end();
});

tape('createConfigsClient: other options pass through, options not mutated, explicit sdkKey overridden', assert => {
  const { impl, calls } = recorder();
  const options = { sdkKey: 'OTHER', sync: { pollingRate: 10 } };
  const copy = JSON.parse(JSON.stringify(options));
  createConfigsClient(impl, fakeFactory({ debug: true }), options);
  assert.deepEqual(options, copy, 'options not mutated');
  assert.equal(calls[0].sdkKey, 'KEY', 'factory sdkKey wins');
  assert.deepEqual(calls[0].sync, { pollingRate: 10 });
  assert.end();
});

function deferred() {
  const d = {};
  d.promise = new Promise((res, rej) => { d.resolve = res; d.reject = rej; });
  return d;
}
const fakeClient = d => ({ whenReady: () => d.promise });

tape('whenReady: both ready -> metadata of each', async assert => {
  const f = deferred(), c = deferred();
  const p = whenReady(fakeClient(f), fakeClient(c));
  f.resolve({ initialCacheLoad: false });
  c.resolve({ initialCacheLoad: true });
  assert.deepEqual(await p, { flags: { initialCacheLoad: false }, configs: { initialCacheLoad: true } });
  assert.end();
});

tape('whenReady: names the client that timed out', async assert => {
  let f = deferred(), c = deferred();
  const cause = new Error('cfg timeout');
  let p = whenReady(fakeClient(f), fakeClient(c));
  f.resolve({});
  c.reject(cause);
  try { await p; assert.fail('should reject'); } catch (e) {
    assert.equal(e.message, 'Configs client timed out before becoming ready');
    assert.equal(e.client, 'configs');
    assert.equal(e.cause, cause);
  }

  f = deferred(); c = deferred();
  const cause2 = new Error('flags timeout');
  p = whenReady(fakeClient(f), fakeClient(c));
  c.resolve({});
  f.reject(cause2);
  try { await p; assert.fail('should reject'); } catch (e) {
    assert.equal(e.message, 'Flags client timed out before becoming ready');
    assert.equal(e.client, 'flags');
    assert.equal(e.cause, cause2);
  }
  assert.end();
});

tape('whenReady: rejects as soon as one rejects, even if the other is pending', async assert => {
  const f = deferred(), c = deferred();
  const p = whenReady(fakeClient(f), fakeClient(c));
  f.reject(new Error('x'));
  try { await p; assert.fail('should reject'); } catch (e) { assert.equal(e.client, 'flags'); }
  assert.end();
});

tape('whenReady: both reject -> first wins, no unhandled rejection', async assert => {
  const unhandled = [];
  const h = r => unhandled.push(r);
  process.on('unhandledRejection', h);
  const f = deferred(), c = deferred();
  const p = whenReady(fakeClient(f), fakeClient(c));
  f.reject(new Error('f'));
  c.reject(new Error('c'));
  try { await p; assert.fail('should reject'); } catch (e) { assert.equal(e.client, 'flags'); }
  await new Promise(r => setTimeout(r, 20));
  process.removeListener('unhandledRejection', h);
  assert.deepEqual(unhandled, [], 'no unhandled rejections');
  assert.end();
});

tape('whenReady: late-ready after timeout does not change rejected promise; clients untouched', async assert => {
  const f = deferred(), c = deferred();
  let touched = false;
  const flags = { whenReady: () => f.promise, destroy: () => { touched = true; } };
  const configs = { whenReady: () => c.promise, destroy: () => { touched = true; } };
  const keys = [Object.keys(flags), Object.keys(configs)];
  const p = whenReady(flags, configs);
  c.reject(new Error('t'));
  let err;
  try { await p; } catch (e) { err = e; }
  f.resolve({ initialCacheLoad: true });
  await new Promise(r => setTimeout(r, 10));
  try { await p; assert.fail('still rejected'); } catch (e) { assert.equal(e, err, 'same rejection'); }
  assert.notOk(touched, 'no destroy');
  assert.deepEqual([Object.keys(flags), Object.keys(configs)], keys);
  assert.end();
});
