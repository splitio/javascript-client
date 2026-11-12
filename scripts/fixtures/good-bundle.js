// Good bundle: only guarded references to the process global, like splitio-commons does.
var isNode = typeof process !== 'undefined' && typeof process.version !== 'undefined';
var key = isNode ? process.env.SPLITIO_DEBUG : null;
// node-fetch is not pulled into browser bundles (comment only).
var url = "https://sdk.split.io";
