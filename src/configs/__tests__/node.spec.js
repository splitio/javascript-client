import tape from 'tape';
import { ConfigsClient as FromNode } from '../node';
import { ConfigsClient as FromIndex } from '../../index';
import { ConfigsClient as Real } from '@splitsoftware/configs';

tape('configs/node: ConfigsClient is the real client from @splitsoftware/configs', assert => {
  assert.equal(typeof FromNode, 'function');
  assert.equal(FromNode, Real);
  assert.equal(FromIndex, Real, 'src/index.js exposes the same ConfigsClient');
  assert.end();
});
