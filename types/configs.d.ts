// Hand-written copy of the public surface of @splitsoftware/configs (never imports its declarations).
// Module-scoped so it cannot collide with the declarations in the global `SplitIO` namespace.

import '@splitsoftware/splitio-commons';

/** JSON value (not yet exported by the installed splitio-commons types). */
export type JsonValue = string | number | boolean | null | JsonValue[] | JsonObject;
/** Raw JSON object. */
export type JsonObject = { [key: string]: JsonValue };
/** Target of a config evaluation (mirrors SplitIO.Target in the splitio-commons version that @splitsoftware/configs uses). */
export interface Target {
  key: SplitIO.SplitKey;
  attributes?: SplitIO.Attributes;
}

/**
 * Fallback configuration objects returned by the `client.getConfig` method when the SDK is not ready or the provided config name is not found.
 */
export type FallbackConfigs = {
  /**
   * Fallback config for all config names.
   */
  global?: Config;
  /**
   * Fallback configs for specific config names. It takes precedence over the global fallback config.
   */
  byName?: {
    [configName: string]: Config;
  };
}

/**
 * Configs SDK settings.
 */
export interface ConfigsClientSettings {
  /**
   * SDK key used to authenticate with Harness services.
   *
   * @see {@link https://developer.harness.io/docs/feature-management-experimentation/management-and-administration/account-settings/api-keys/}
   */
  sdkKey: string;
  /**
   * Log level for SDK logging.
   * - `'none'`: No logging
   * - `'error'`: Log errors only
   * - `'warn'`: Log warnings and errors
   * - `'info'`: Log info, warnings, and errors
   * - `'debug'`: Log debug info and above
   * @defaultValue `'none'`
   */
  logLevel?: 'none' | 'error' | 'warn' | 'info' | 'debug';
  /**
   * Synchronization configuration.
   */
  sync?: {
    /**
     * Synchronization mode: streaming (SSE) or polling.
     *
     * @defaultValue `'streaming'`
     */
    mode?: 'polling' | 'streaming';
    /**
     * Polling rate for configs and segments refresh, in seconds. Minimum value: 5.
     *
     * @defaultValue `60`
     */
    pollingRate?: number;
    /**
     * Push rate for events and impressions, in seconds. Minimum value: 60.
     *
     * @defaultValue `60`
     */
    pushRate?: number;
    /**
     * Maximum queue size for events and impressions. When the queue reaches this size, a flush is triggered. Minimum value: 1000.
     *
     * @defaultValue `10000`
     */
    queueSize?: number;
    /**
     * Time in seconds before emitting the `SDK_READY_TIMED_OUT` event.
     * A value of `-1` disables the timeout and thus the event is never emitted.
     *
     * @defaultValue `10`
     */
    readyTimeout?: number;
    /**
     * Base URLs used by the SDK for different services.
     */
    serviceEndpoints?: {
      /**
       * String property to override the base URL where the SDK will get JWT authentication credentials.
       *
       * @defaultValue `'https://auth.split.io'`
       */
      auth?: string;
      /**
       * String property to override the base URL where the SDK will get rollout plan related data, like configs and segments definitions.
       *
       * @defaultValue `'https://configs.split.io'`
       */
      configs?: string;
      /**
       * String property to override the base URL where the SDK will post event-related information like impressions.
       *
       * @defaultValue `'https://events.split.io'`
       */
      events?: string;
      /**
       * String property to override the base URL where the SDK will connect to receive streaming updates.
       *
       * @defaultValue `'https://streaming.split.io'`
       */
      streaming?: string;
    };
  };
  /**
   * Fallback configuration objects returned by the `client.getConfig` method when the SDK is not ready or the provided config name is not found.
   */
  fallbackConfigs?: FallbackConfigs;
  /**
   * Custom options object for HTTP(S) requests.
   * If provided, this object is merged with the options object passed by the SDK for EventSource and Fetch calls.
   */
  requestOptions?: {
    /**
     * Custom Node.js HTTP(S) Agent used by the SDK for HTTP(S) requests.
     *
     * You can use it, for example, for certificate pinning or setting a network proxy:
     *
     * ```
     * const { ConfigsClient } = require('@splitsoftware/configs');
     * const { HttpsProxyAgent } = require('https-proxy-agent');
     *
     * const proxyAgent = new HttpsProxyAgent(process.env.HTTPS_PROXY || 'http://10.10.1.10:1080');
     *
     * const client = ConfigsClient({
     *   ...
     *   requestOptions: {
     *     agent: proxyAgent
     *   }
     * })
     * ```
     *
     * @see {@link https://nodejs.org/api/https.html#class-httpsagent}
     *
     * @defaultValue `undefined`
     */
    agent?: import('http').RequestOptions['agent'];
  };
}

/**
 * Config object returned by getConfig.
 */
export type Config = {
  /**
   * The name of the variant.
   */
  variant: string;
  /**
   * The config value, a raw JSON object.
   */
  value: JsonObject;
}

/**
 * Configs SDK client interface.
 */
export interface ConfigsClient extends Omit<SplitIO.IStatusInterface, 'ready' | 'whenReadyFromCache'> {
  /**
   * Destroys the client.
   *
   * @returns A promise that resolves once all clients are destroyed.
   */
  destroy(): Promise<void>;
  /**
   * Gets the config object for a given config name and optional target. If no target is provided, the default variant of the config is returned.
   *
   * @param configName - The name of the config we want to get.
   * @param target - The target of the config evaluation.
   * @param options - An object of type EvaluationOptions for advanced evaluation options.
   * @returns The config object.
   */
  getConfig(configName: string, target?: Target, options?: SplitIO.EvaluationOptions): Config;
  /**
   * Gets the {@link AiConfig} object for a given config name and optional target. If no target is provided, the default variant of the config is returned.
   *
   * Only AI type configs are resolved; unlike `getConfig`, which resolves configs of any type, this method treats a non-AI type config as an evaluation exception. As in `getConfig`, `fallbackConfigs` are used when the evaluation results in the `"control"` variant (e.g., the config is not found or is not an AI type config), and the `"control"` variant is returned if no fallback applies.
   *
   * The provided {@link Parser} turns the raw config value into a typed schema `T`, reachable via {@link AiConfig.parsedValue}. The parser is also applied to fallback values. `parsedValue` is `null` for the `"control"` variant, or when the parser returns `null` or throws. The SDK ships {@link LlmCallParser} for the common LLM-call shape; you can also pass your own `Parser` implementation.
   *
   * @param configName - The name of the AI config we want to get.
   * @param parser - The parser used to turn the raw config value into a typed schema `T`.
   * @param target - The target of the config evaluation.
   * @param options - An object of type EvaluationOptions for advanced evaluation options.
   * @returns The AI config wrapper.
   */
  getAiConfig<T>(configName: string, parser: Parser<T>, target?: Target, options?: SplitIO.EvaluationOptions): AiConfig<T>;
  /**
   * Tracks an event to be fed to the results product on Harness FME user interface.
   *
   * @param trafficKey - The key that identifies the entity related to this event.
   * @param trafficType - The traffic type of the entity related to this event. See {@link https://developer.harness.io/docs/feature-management-experimentation/management-and-administration/fme-settings/traffic-types/}
   * @param eventType - The event type corresponding to this event.
   * @param value - The value of this event.
   * @param properties - The properties of this event. Values can be string, number, boolean or null.
   * @returns Whether the event was added to the queue successfully or not.
   */
  track(trafficKey: SplitIO.SplitKey, trafficType: string, eventType: string, value?: number, properties?: SplitIO.Properties): boolean;
}

/**
 * Wraps the raw config value passed to {@link Parser.parse}.
 */
export interface ParseSource {
  /**
   * The raw config value.
   */
  value: JsonObject;
}

/**
 * Turns a raw config value into a typed schema `T`. Passed to {@link ConfigsClient.getAiConfig}.
 * Implement this to support a custom schema; the SDK ships {@link LlmCallParser} for the common LLM-call shape.
 */
export interface Parser<T> {
  /**
   * Parses the raw config value into a typed schema `T`. Returns `null` or throws if the value cannot be parsed.
   *
   * Not called when the evaluation results in the `"control"` variant, unless `fallbackConfigs` override it.
   *
   * @param source - The {@link ParseSource} wrapping the raw config value.
   */
  parse(source: ParseSource): T | null;
}

/**
 * Common LLM-call schema, produced by {@link LlmCallParser}. Fields are absent when missing from
 * the raw value or of an unexpected type; provider-specific fields remain in {@link AiConfig.value}.
 */
export interface LlmCall {
  provider?: string;
  model?: string;
  system_prompt?: string;
  user_prompt?: string;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
}

/**
 * AI config wrapper returned by {@link ConfigsClient.getAiConfig}.
 * Extends {@link Config} with {@link AiConfig.parsedValue} to obtain the parsed schema `T`.
 */
export interface AiConfig<T> extends Config {
  /**
   * The config value parsed into the schema `T` by the {@link Parser} passed to `getAiConfig`,
   * or `null` for the `"control"` variant (the parser is not called) or when the parser returns `null` or throws.
   */
  parsedValue: T | null;
}

/**
 * Factory function of the Configs SDK Client (Node only).
 */
export function ConfigsClient(settings: ConfigsClientSettings): ConfigsClient;

/**
 * Built-in {@link Parser} for the common LLM-call schema {@link LlmCall}.
 */
export class LlmCallParser implements Parser<LlmCall> {
  static readonly instance: LlmCallParser;
  parse(source: ParseSource): LlmCall | null;
}

/**
 * Creates a ConfigsClient bound to a Flags factory: reuses its SDK key, log level and (Node) request options.
 * `sdkKey` cannot be passed; the factory's is always used.
 */
export function createConfigsClient(
  factory: SplitIO.ISDK | SplitIO.IAsyncSDK,
  options?: Omit<ConfigsClientSettings, 'sdkKey'> & { sdkKey?: never }
): ConfigsClient;

/**
 * Resolves with both ready metadatas once both clients are ready; rejects as soon as either times out,
 * with an Error whose `client` is 'flags' or 'configs' and `cause` the original rejection.
 */
export function whenReady(
  flagsClient: SplitIO.IClient | SplitIO.IAsyncClient,
  configsClient: ConfigsClient
): Promise<{ flags: SplitIO.SdkReadyMetadata; configs: SplitIO.SdkReadyMetadata }>;
