import * as JsSdk from '../types/index';
import * as ServerSdk from '../types/server/index';

const { ConfigsClient, createConfigsClient, whenReady, LlmCallParser } = JsSdk;

const factory: SplitIO.ISDK = JsSdk.SplitFactory({ core: { authorizationKey: 'k' } });
const asyncFactory: SplitIO.IAsyncSDK = ServerSdk.SplitFactory({ core: { authorizationKey: 'k' }, mode: 'consumer', storage: { type: 'REDIS' } } as SplitIO.INodeAsyncSettings);

const direct: JsSdk.Configs.ConfigsClient = ConfigsClient({ sdkKey: 'k' });
const bound = createConfigsClient(factory);
const bound2 = ServerSdk.createConfigsClient(factory, { logLevel: 'debug', sync: { pollingRate: 10 } });
const bound3 = createConfigsClient(asyncFactory);

const cfg: JsSdk.Configs.Config = direct.getConfig('name', { key: 'user', attributes: { a: 1 } });
// @ts-expect-error a bare string is not a Target
direct.getConfig('name', 'user');
const ai = bound.getAiConfig('name', LlmCallParser.instance);
const model: string | undefined | null = ai.parsedValue && ai.parsedValue.model;
bound2.track('k', 'user', 'evt');

whenReady(factory.client(), bound).then(r => {
  const a: boolean | undefined = r.flags.initialCacheLoad;
  const b: SplitIO.SdkReadyMetadata = r.configs;
});

// @ts-expect-error sdkKey is not accepted by createConfigsClient
createConfigsClient(factory, { sdkKey: 'x' });
// @ts-expect-error bad logLevel
createConfigsClient(factory, { logLevel: 'verbose' });
// @ts-expect-error settings require sdkKey
ConfigsClient({});

export { cfg, model, bound3 };
