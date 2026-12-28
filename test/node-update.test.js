import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { check } from '../scripts/node-update.mjs';
import { NODE_VERSIONS, nodeNotice, nodeSupported, tooOld } from '../src/node-check.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), today = '2026-12-27';
const current = { default: '26.15.1', lines: { 22: { latest: '22.24.0', end: '2027-04-30' }, 24: { latest: '24.24.0', end: '2028-04-30' }, 26: { latest: '26.15.1', end: '2029-04-30' } } };
const schedule = { v20: { lts: '2023-10-24', end: '2026-04-30' }, v22: { lts: '2024-10-29', end: '2027-04-30' }, v24: { lts: '2025-10-28', end: '2028-04-30' }, v25: { end: '2026-06-01' }, v26: { lts: '2026-10-28', end: '2029-04-30' }, v27: { lts: '2027-10-20', end: '2030-04-30' } };
const index = (...versions) => versions.map(v => ({ version: 'v' + v, lts: !v.startsWith('27.0.0') && 'Name' }));
const same = ['20.20.2', '22.24.0', '24.24.0', '26.9.0', '26.15.1', '27.0.0-alpha.0.5.0'];

test('node update: nothing new, a new default, a fix in an older line', () => {
  const none = check(current, index(...same), schedule, { today }); assert.equal(none.update, false); assert.equal(none.newLine, null); assert.deepEqual(none.versions, current);
  const next = check(current, index(...same, '26.16.0', '22.24.1'), schedule, { today });
  assert.equal(next.update, true); assert.equal(next.default, '26.16.0'); assert.deepEqual(next.changes, [{ line: 22, from: '22.24.0', to: '22.24.1' }, { line: 26, from: '26.15.1', to: '26.16.0' }]);
  assert.equal(check(current, index('22.23.0', '24.24.0', '26.14.0'), schedule, { today }).update, false, 'never backwards');
});

test('node update: a new LTS line becomes the default by itself, or Relay stays when its tests fail', () => {
  const late = { today: '2027-11-01' }, list = index(...same, '27.9.0', '26.20.0');
  const next = check(current, list, schedule, late); assert.equal(next.newLine, 27); assert.equal(next.update, true); assert.equal(next.default, '27.9.0'); assert.equal(next.versions.lines[27].latest, '27.9.0'); assert.equal(next.versions.lines[22], undefined, 'an ended line is dropped');
  const stay = check(current, list, schedule, { ...late, stay: true }); assert.equal(stay.newLine, null); assert.equal(stay.default, '26.20.0'); assert.equal(stay.update, true); assert.equal(stay.versions.lines[27], undefined);
  assert.equal(check(current, index(...same, '27.9.0'), schedule, { ...late, stay: true }).update, false, 'nothing new for the line in use');
  assert.equal(check(current, list, schedule, { today }).default, '26.20.0', 'not before it is an LTS line');
  assert.equal(check(current, list, schedule, { today: '2029-05-01' }).default, '27.9.0', 'an ended default moves on'); assert.throws(() => check(current, list, schedule, { today: '2029-05-01', stay: true }), /no longer gets fixes/); assert.throws(() => check(current, [], schedule, { today }), /no supported/);
});

test('node update: apply writes the versions, the patch bump and the changelog', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'relay-node-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const d of ['scripts', 'src']) mkdirSync(join(dir, d));
  for (const f of ['scripts/baileys-update.mjs', 'scripts/node-update.mjs', 'src/node-versions.json', 'package.json', 'server.json', 'CHANGELOG.md', '.node-version', 'Dockerfile', 'Dockerfile.glama']) cpSync(join(ROOT, f), join(dir, f));
  const { apply } = await import(pathToFileURL(join(dir, 'scripts/node-update.mjs')).href), read = f => readFileSync(join(dir, f), 'utf8');
  const out = apply(check(current, index(...same, '26.16.0'), schedule, { today }));
  assert.equal(JSON.parse(read('package.json')).version, out.relay); assert.equal(JSON.parse(read('server.json')).packages[0].version, out.relay);
  assert.equal(read('.node-version'), '26.16.0\n'); assert.equal(JSON.parse(read('src/node-versions.json')).default, '26.16.0');
  assert.match(read('CHANGELOG.md'), new RegExp('^# Changelog\\n\\n## ' + out.relay.replaceAll('.', '\\.') + ' — .*\\n\\n### Changed\\n- \\*\\*Node\\.js updated:\\*\\* 26\\.15\\.1 → 26\\.16\\.0'));
  apply(check(current, index(...same, '27.9.0'), schedule, { today: '2027-11-01' })); for (const f of ['Dockerfile', 'Dockerfile.glama']) assert.match(read(f), /^FROM node:27-/m);
});

test('the default is the same everywhere, and old versions get a clear message', () => {
  assert.equal(readFileSync(join(ROOT, '.node-version'), 'utf8').trim(), NODE_VERSIONS.default);
  for (const f of ['Dockerfile', 'Dockerfile.glama']) assert.match(readFileSync(join(ROOT, f), 'utf8'), new RegExp('^FROM node:' + NODE_VERSIONS.default.split('.')[0] + '-', 'm'), f);
  assert.equal(nodeSupported('20.20.2'), false); assert.equal(nodeSupported('22.12.0'), false); assert.equal(nodeSupported('22.13.0'), true); assert.equal(nodeSupported('26.0.0'), true);
  assert.match(tooOld('20.20.2', {}), /has 20\.20\.2\.\nInstall Node\.js \d+\.\d+\.\d+ from https:\/\/nodejs\.org/); assert.match(tooOld('20.1.0', { TERMUX_VERSION: '1' }), /pkg install/);
  const o = { versions: current, today };
  assert.equal(nodeNotice('26.15.1', o), ''); assert.equal(nodeNotice('26.13.1', o), 'Node.js 26.15.1 is available'); assert.match(nodeNotice('25.9.0', o), /no longer gets security fixes/); assert.equal(nodeNotice('27.1.0', o), '');
  assert.match(nodeNotice('22.24.0', { versions: current, today: '2027-05-01' }), /no longer gets security fixes/);
});
