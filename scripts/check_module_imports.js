'use strict';

// Smoke test of the package entry points (`exports` field of package.json): verifies that the root, `client` and
// `server` entries can be loaded with both native ESM `import` and CommonJS `require`. It imports the package by
// name (package self-reference), not by file path, so the `exports` map is exercised. It also verifies that the type
// declaration subpaths resolve to the expected files. Run after building `cjs`.
const { execFileSync } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const entries = ['@splitsoftware/splitio', '@splitsoftware/splitio/client', '@splitsoftware/splitio/server'];

const assertFactory = 'if (typeof SplitFactory !== \'function\') throw new Error(\'SplitFactory is not a function\');';
const checks = [];
entries.forEach((entry) => {
  checks.push([`ESM import of ${entry}`, ['--input-type=module', '-e',
    `import { SplitFactory } from '${entry}'; import pkg from '${entry}'; ${assertFactory} if (pkg.SplitFactory !== SplitFactory) throw new Error('Default export is not the CommonJS module');`
  ]]);
  checks.push([`CJS require of ${entry}`, ['-e',
    `const { SplitFactory } = require('${entry}'); ${assertFactory}`
  ]]);
});

let failed = false;
checks.forEach(([name, args]) => {
  try {
    execFileSync(process.execPath, args, { cwd: root, stdio: 'pipe' });
    console.log(`OK     ${name}`);
  } catch (error) {
    failed = true;
    console.error(`FAILED ${name}\n${error.stderr ? error.stderr.toString() : error.message}`);
  }
});

// Type declaration subpaths, resolved by TypeScript through the `exports` map with `moduleResolution` `node16`,
// `nodenext` and `bundler`. Directory subpaths, like `types/client`, need explicit entries in the `exports` map.
const typeEntries = {
  '@splitsoftware/splitio/types': 'types/index.d.ts',
  '@splitsoftware/splitio/types/client': 'types/client/index.d.ts',
  '@splitsoftware/splitio/types/server': 'types/server/index.d.ts',
  '@splitsoftware/splitio/types/splitio': 'types/splitio.d.ts',
  '@splitsoftware/splitio/types/splitio.d.ts': 'types/splitio.d.ts',
};
Object.keys(typeEntries).forEach((entry) => {
  const name = `Resolution of ${entry}`;
  try {
    const resolved = require.resolve(entry);
    const expected = path.join(root, typeEntries[entry]);
    if (resolved !== expected) throw new Error(`Resolved to ${resolved} instead of ${expected}`);
    console.log(`OK     ${name}`);
  } catch (error) {
    failed = true;
    console.error(`FAILED ${name}\n${error.message}`);
  }
});

process.exit(failed ? 1 : 0);
