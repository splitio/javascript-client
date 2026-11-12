import { ConfigsClient } from './';
import { createConfigsClient as createCore, whenReady } from './helpersCore';

export function createConfigsClient(factory, options) {
  return createCore(ConfigsClient, factory, options);
}

export { whenReady };
