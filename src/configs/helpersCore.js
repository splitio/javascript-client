const LOG_LEVELS = { ERROR: 'error', WARN: 'warn', INFO: 'info', DEBUG: 'debug' };

function deriveLogLevel(debug) {
  if (debug === true) return 'debug';
  return typeof debug === 'string' ? LOG_LEVELS[debug] : undefined;
}

/**
 * Creates a configs client bound to a flags factory: reuses its SDK key, log level and Node request options.
 * An explicit `options.sdkKey` is ignored; the factory's always wins.
 */
export function createConfigsClient(ConfigsClientImpl, factory, options) {
  const fs = factory.settings;
  const settings = Object.assign({}, options);

  settings.sdkKey = fs.core.authorizationKey;

  if (settings.logLevel === undefined) {
    const level = deriveLogLevel(fs.debug);
    if (level) settings.logLevel = level; else delete settings.logLevel;
  }
  if (settings.requestOptions === undefined) {
    const ro = fs.sync && fs.sync.requestOptions;
    if (ro) settings.requestOptions = ro; else delete settings.requestOptions;
  }

  return ConfigsClientImpl(settings);
}

function timeoutError(client, cause) {
  const error = new Error((client === 'flags' ? 'Flags' : 'Configs') + ' client timed out before becoming ready');
  error.client = client;
  error.cause = cause;
  return error;
}

/**
 * Resolves `{ flags, configs }` ready metadata when both clients are ready; rejects with the first timeout.
 * Does not alter either client.
 */
export function whenReady(flagsClient, configsClient) {
  const flags = Promise.resolve(flagsClient.whenReady()).catch(e => { throw timeoutError('flags', e); });
  const configs = Promise.resolve(configsClient.whenReady()).catch(e => { throw timeoutError('configs', e); });
  // Promise.all attaches handlers to both, so a second rejection is handled.
  return Promise.all([flags, configs]).then(r => ({ flags: r[0], configs: r[1] }));
}
