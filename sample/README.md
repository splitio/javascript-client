# Configs co-export sample (POC)

Proof of concept: `ConfigsClient` from `@splitsoftware/configs` is importable from the flags SDK package.

```js
import { SplitFactory, ConfigsClient, createConfigsClient, whenReady } from '@splitsoftware/splitio';
```

- `ConfigsClient`: the Node configs client, re-exported unchanged. `getConfig(key, name, attrs?)`.
- `createConfigsClient(factory, settings?)`: builds a configs client from a flags factory, reusing its SDK key.
- `whenReady(...clients)`: resolves when every given client is ready. State stays independent per client.
- Types are hand-written in `types/configs.d.ts`.

## Run it

```
bash sample/run.sh
```

It builds and packs this branch, installs the tarball into `sample/`, and runs `app.cjs` and `app.mjs` against a local stub server. Expected: flag `on`, config alice red, bob blue, in both CJS and ESM. Needs network access to public npm.

## Limits

- Node only. The browser entry resolves a stub that throws "ConfigsClient is Node-only", which keeps the UMD bundle under its size limit.
- This package pins commons 2.13.1, `@splitsoftware/configs` pins 3.2.0. Both copies coexist in `node_modules` without clashes (shown by the sample).
- POC only: nothing is published, and this branch is not merged to `development`.
