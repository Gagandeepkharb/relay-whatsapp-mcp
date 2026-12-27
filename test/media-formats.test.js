import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MEDIA_FORMATS } from '../src/media-formats.js';
import { makeSticker } from '../src/sticker.js';
import { Speech } from '../src/speech.js';

test('the media worker allows the same formats', () => {
  const worker = readFileSync(new URL('../scripts/media-worker.py', import.meta.url), 'utf8');
  assert.ok(worker.includes("SAFE_INPUT=['-format_whitelist','" + MEDIA_FORMATS + "']")); assert.doesNotMatch(worker.replaceAll("*SAFE_INPUT,'-i',str(path)", ''), /'-i',str\(path\)/); assert.match(worker, /FFPROBE,'-v','error',\*SAFE_INPUT/);
});

test('a playlist posing as a picture or sound cannot pull in another file', { skip: spawnSync('ffmpeg', ['-version']).status !== 0 && 'ffmpeg not installed' }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'relay-formats-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const make = (...a) => assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', ...a]).status, 0);
  make('-i', 'color=red:s=64x64', '-frames:v', '1', join(dir, 'bob.png')); make('-i', 'sine=duration=1', join(dir, 'bob.wav'));
  for (const name of ['bob.png', 'bob.wav']) writeFileSync(join(dir, name + '.bin'), 'ffconcat version 1.0\nfile ' + name + '\n');
  assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, 'bob.png.bin'), '-frames:v', '1', join(dir, 'o.png')]).status, 0, 'ffmpeg alone follows it');
  await assert.rejects(makeSticker(join(dir, 'bob.png.bin'), { mimeType: 'image/png', dir }), /Could not make a sticker/); assert.ok((await makeSticker(join(dir, 'bob.png'), { mimeType: 'image/png', dir })).length);
  const speech = new Speech({ dir }); await assert.rejects(speech.voiceNote(join(dir, 'bob.wav.bin'))); const note = await speech.voiceNote(join(dir, 'bob.wav')); assert.ok(note.path); note.cleanup?.();
});
