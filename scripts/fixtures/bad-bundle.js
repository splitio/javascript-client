// Deliberately bad bundle fixture: pulls Node-only modules.
(function (root, factory) {
  var fetch = require("node-fetch");
  var https = require('https');
  var proc = require("process");
  var viaNode = require("node:https");
  module.exports = factory(fetch, https, proc, viaNode);
})(this, function () { return {}; });
