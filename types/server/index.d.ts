// Declaration file for JavaScript Split Software SDK
// Project: https://www.split.io/

import '@splitsoftware/splitio-commons';
import * as C from '../configs';

export = JsSdk;

declare namespace JsSdk {
  /**
   * Split.io SDK factory function.
   * The settings parameter should be an object that complies with the SplitIO.INodeAsyncSettings.
   * For more information read the corresponding article: @see {@link https://developer.harness.io/docs/feature-management-experimentation/sdks-and-infrastructure/server-side-sdks/nodejs-sdk/#configuration}
   */
  export function SplitFactory(settings: SplitIO.INodeAsyncSettings): SplitIO.IAsyncSDK;
  /**
   * Split.io SDK factory function.
   * The settings parameter should be an object that complies with the SplitIO.INodeSettings.
   * For more information read the corresponding article: @see {@link https://developer.harness.io/docs/feature-management-experimentation/sdks-and-infrastructure/server-side-sdks/nodejs-sdk/#configuration}
   */
  export function SplitFactory(settings: SplitIO.INodeSettings): SplitIO.ISDK;

  /**
   * Hand-written Configs SDK types (ConfigsClientSettings, Config, AiConfig, ...), module-scoped to avoid colliding with `SplitIO`.
   */
  export import Configs = C;
  export import ConfigsClient = C.ConfigsClient;
  export import LlmCallParser = C.LlmCallParser;
  export import createConfigsClient = C.createConfigsClient;
  export import whenReady = C.whenReady;
}
