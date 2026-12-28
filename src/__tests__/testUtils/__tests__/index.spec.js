import tape from 'tape-catch';
import { url } from '../index';

const settings = {
  urls: {
    sdk: 'https://sdk.test',
    events: 'https://events.test',
    auth: 'https://auth.test',
    streaming: 'https://streaming.test',
    telemetry: 'https://telemetry.test',
    configs: 'https://configs.test',
  }
};

tape('testUtils / url routes configs and segmentChanges requests to the expected servers', assert => {
  assert.equal(url(settings, '/v1/configs'), 'https://configs.test/v1/configs', 'configs requests use the configs server');
  assert.equal(url(settings, '/v1/configs?since=-1'), 'https://configs.test/v1/configs?since=-1', 'configs requests with query use the configs server');

  assert.equal(url(settings, '/segmentChanges/segment_1?since=-1'), 'https://sdk.test/segmentChanges/segment_1?since=-1', 'segmentChanges requests use the sdk server');
  assert.equal(url(settings, '/v1/segmentChanges/segment_1'), 'https://sdk.test/v1/segmentChanges/segment_1', '/v1/segmentChanges requests do not use the configs matcher');
  assert.equal(url(settings, '/configs'), 'https://sdk.test/configs', 'configs path without the /v1 prefix does not use the configs matcher');
  assert.end();
});
