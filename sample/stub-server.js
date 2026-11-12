// Local stub for the configs HTTP endpoints (same shapes as the e2e mock server of javascript-configs-client).
const http = require('http');

const CONFIGS = {
  configs: {
    since: -1, till: 1457552620999, removed: null,
    updated: [{
      identifier: 'sample_config',
      trafficTypeName: 'user',
      sets: null,
      impressionsDisabled: null,
      variants: { blue: { color: 'blue', hex: '#0000FF' }, red: { color: 'red', hex: '#FF0000' } },
      targeting: {
        default: 'blue', seed: 1234, prerequisites: [],
        conditions: [
          { partitions: [{ variant: 'red', size: 100 }], matchers: [{ type: 'WHITELIST', data: { values: ['alice'] } }] },
          { partitions: [{ variant: 'blue', size: 100 }], matchers: [{ type: 'ALL_KEYS', data: {} }] },
        ],
      },
    }],
  },
  rbs: { since: -1, till: -1, removed: null, updated: [] },
};

function start() {
  const requests = [];
  const server = http.createServer((req, res) => {
    const path = (req.url || '/').split('?')[0];
    requests.push(req.method + ' ' + path);
    const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    if (path === '/api/v1/configs') return send(200, CONFIGS);
    if (path === '/api/v2/auth' || path === '/api/v3/auth') return send(200, { pushEnabled: false, token: '' });
    return send(200, {}); // events and anything else
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({
    url: 'http://127.0.0.1:' + server.address().port,
    requests,
    stop: () => new Promise(r => { server.closeAllConnections(); server.close(r); }),
  })));
}

module.exports = { start };
