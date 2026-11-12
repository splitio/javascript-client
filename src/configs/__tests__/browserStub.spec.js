import tape from 'tape';
import { ConfigsClient } from '../browser';

tape('configs/browser: ConfigsClient stub throws a Node-only error', assert => {
  assert.equal(typeof ConfigsClient, 'function');
  assert.throws(() => ConfigsClient(), /ConfigsClient is Node-only/);
  assert.throws(() => new ConfigsClient({}), /ConfigsClient is Node-only/);
  assert.end();
});
