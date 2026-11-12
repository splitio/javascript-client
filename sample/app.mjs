// ESM: both names from the single package @splitsoftware/splitio.
import path from 'path';
import { fileURLToPath } from 'url';
import { SplitFactory, ConfigsClient, createConfigsClient, whenReady } from '@splitsoftware/splitio';
import stubServer from './stub-server.js';
const startStub = stubServer.start;
const FEATURES = path.join(path.dirname(fileURLToPath(import.meta.url)), 'features.yaml');

(async () => {
  console.log('[esm] ConfigsClient type:', typeof ConfigsClient, '| SplitFactory type:', typeof SplitFactory);
  const stub = await startStub();
  const factory = SplitFactory({ core: { authorizationKey: 'localhost' }, features: FEATURES });
  const flags = factory.client();
  const configs = createConfigsClient(factory, { sync: { mode: 'polling', serviceEndpoints: { auth: stub.url, configs: stub.url, events: stub.url } } });
  await whenReady(flags, configs);
  console.log('[esm] flag treatment:', flags.getTreatment('qa-user', 'sample_flag'));
  console.log('[esm] config (alice):', JSON.stringify(configs.getConfig('sample_config', { key: 'alice' })));
  console.log('[esm] config (bob):', JSON.stringify(configs.getConfig('sample_config', { key: 'bob' })));
  console.log('[esm] stub requests:', stub.requests.join(', '));
  await Promise.all([flags.destroy(), configs.destroy()]);
  await stub.stop();
})().catch(e => { console.error(e); process.exit(1); });
