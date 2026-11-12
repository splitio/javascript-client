// CJS: both names from the single package @splitsoftware/splitio.
const path = require('path');
const { SplitFactory, ConfigsClient, createConfigsClient, whenReady } = require('@splitsoftware/splitio');
const { start: startStub } = require('./stub-server');
const FEATURES = path.join(__dirname, 'features.yaml');

(async () => {
  console.log('[cjs] ConfigsClient type:', typeof ConfigsClient, '| SplitFactory type:', typeof SplitFactory);
  const stub = await startStub();
  const factory = SplitFactory({ core: { authorizationKey: 'localhost' }, features: FEATURES });
  const flags = factory.client();
  const configs = createConfigsClient(factory, { sync: { mode: 'polling', serviceEndpoints: { auth: stub.url, configs: stub.url, events: stub.url } } });
  await whenReady(flags, configs);
  console.log('[cjs] flag treatment:', flags.getTreatment('qa-user', 'sample_flag'));
  console.log('[cjs] config (alice):', JSON.stringify(configs.getConfig('sample_config', { key: 'alice' })));
  console.log('[cjs] config (bob):', JSON.stringify(configs.getConfig('sample_config', { key: 'bob' })));
  console.log('[cjs] stub requests:', stub.requests.join(', '));
  await Promise.all([flags.destroy(), configs.destroy()]);
  await stub.stop();
})().catch(e => { console.error(e); process.exit(1); });
