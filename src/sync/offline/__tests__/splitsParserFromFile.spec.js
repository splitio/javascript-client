import tape from 'tape-catch';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { splitsParserFromFileFactory } from '../splitsParserFromFile';

const VALID_YAML = `
- flag_a:
    treatment: "on"
- flag_b:
    treatment: "off"
`;

const VALID_SPLIT = `
flag_a on
flag_b off
`;

const logMock = { error() { }, warn() { }, debug() { }, info() { } };

function createTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'splitsParserFromFile-'));
}

// Replaces the file with a directory of the same name, so that `existsSync` passes but `readFileSync` fails
function makeUnreadable(filePath) {
  fs.unlinkSync(filePath);
  fs.mkdirSync(filePath);
}

function loadValidMock(assert, parser, settings, filePath, content) {
  fs.writeFileSync(filePath, content);
  const result = parser(settings);
  assert.deepEqual(result.d.updated.map(flag => flag.name).sort(), ['flag_a', 'flag_b'], 'Valid mock is initially loaded');
  assert.deepEqual(result.d.removed, [], 'Nothing is removed on the initial load');
}

tape('splitsParserFromFile', t => {

  t.test('Unchanged content after a valid load produces no changes', assert => {
    const filePath = path.join(createTmpDir(), 'mock.yaml');
    const settings = { features: filePath, log: logMock };
    const parser = splitsParserFromFileFactory();

    loadValidMock(assert, parser, settings, filePath, VALID_YAML);

    assert.deepEqual(parser(settings), {}, 'Unchanged content produces no `d` payload, so no additions, updates or removals');
    assert.end();
  });

  t.test('File-read error after a valid load does not remove flags (YAML)', assert => {
    const filePath = path.join(createTmpDir(), 'mock.yaml');
    const settings = { features: filePath, log: logMock };
    const parser = splitsParserFromFileFactory();

    loadValidMock(assert, parser, settings, filePath, VALID_YAML);

    makeUnreadable(filePath);
    assert.deepEqual(parser(settings), {}, 'Read error produces no `d` payload and no removals');
    assert.end();
  });

  t.test('File-read error after a valid load does not remove flags (.split)', assert => {
    const filePath = path.join(createTmpDir(), 'mock.split');
    const settings = { features: filePath, log: logMock };
    const parser = splitsParserFromFileFactory();

    loadValidMock(assert, parser, settings, filePath, VALID_SPLIT);

    makeUnreadable(filePath);
    assert.deepEqual(parser(settings), {}, 'Read error produces no `d` payload and no removals');
    assert.end();
  });

  t.test('Malformed YAML after a valid load does not remove flags', assert => {
    const filePath = path.join(createTmpDir(), 'mock.yaml');
    const settings = { features: filePath, log: logMock };
    const parser = splitsParserFromFileFactory();

    loadValidMock(assert, parser, settings, filePath, VALID_YAML);

    fs.writeFileSync(filePath, '- flag_a:\n    treatment: "on\n  : [');
    assert.deepEqual(parser(settings), {}, 'Parse error produces no `d` payload and no removals');

    // Recovering with the same valid content as before produces no changes either
    fs.writeFileSync(filePath, VALID_YAML);
    assert.deepEqual(parser(settings), {}, 'Restoring the previous valid content produces no changes');
    assert.end();
  });

  t.test('Valid empty input after a valid load removes the previous flags (YAML)', assert => {
    const filePath = path.join(createTmpDir(), 'mock.yaml');
    const settings = { features: filePath, log: logMock };
    const parser = splitsParserFromFileFactory();

    loadValidMock(assert, parser, settings, filePath, VALID_YAML);

    fs.writeFileSync(filePath, '[]');
    const result = parser(settings);
    assert.deepEqual(result.d.updated, [], 'Nothing is added or updated');
    assert.deepEqual(result.d.removed.sort(), ['flag_a', 'flag_b'], 'Previous flags are removed');
    assert.end();
  });

  t.test('Valid empty input after a valid load removes the previous flags (.split)', assert => {
    const filePath = path.join(createTmpDir(), 'mock.split');
    const settings = { features: filePath, log: logMock };
    const parser = splitsParserFromFileFactory();

    loadValidMock(assert, parser, settings, filePath, VALID_SPLIT);

    fs.writeFileSync(filePath, '');
    const result = parser(settings);
    assert.deepEqual(result.d.updated, [], 'Nothing is added or updated');
    assert.deepEqual(result.d.removed.sort(), ['flag_a', 'flag_b'], 'Previous flags are removed');
    assert.end();
  });

});
