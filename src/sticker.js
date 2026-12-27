// WhatsApp stickers are 512×512 WebP images (animated ones too). A WebP is sent as it is; any other picture,
// GIF or short video is converted with ffmpeg: fitted inside 512×512 on a transparent background, animated
// stickers at most 6 seconds at 15 frames a second, and recompressed until WhatsApp's size limits are met.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { SAFE_INPUT } from './media-formats.js';

export const STICKER_LIMIT = { still: 100 * 1024, animated: 500 * 1024 };

function run(command, args, timeout = 120000) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let error = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), timeout);
    child.stderr.on('data', d => { error += d; if (error.length > 4000) error = error.slice(-4000); });
    child.on('error', e => { clearTimeout(timer); fail(e.code === 'ENOENT' ? new Error('ffmpeg is needed to turn pictures into stickers. Run Enable Media Analysis.command (or install ffmpeg), or send a .webp sticker.') : e); });
    child.on('close', code => { clearTimeout(timer); code === 0 ? done() : fail(new Error('Could not make a sticker from that file: ' + (error.trim().split('\n').pop() || 'ffmpeg failed'))); });
  });
}

// A photo for a chat's wallpaper: everyone in the chat gets it, so nothing hidden in the file (place, camera, time) may go along.
// A JPEG without such data, like the ones the dashboard makes, is used as it is; anything else is made anew with ffmpeg.
export async function wallpaperJpeg(path, { ffmpeg = 'ffmpeg', dir }) {
  const bytes = readFileSync(path);
  if (cleanJpeg(bytes)) return bytes;
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const out = resolve(dir, randomUUID() + '.jpg');
  try {
    await run(ffmpeg, ['-v', 'error', '-nostdin', '-y', ...SAFE_INPUT, '-i', path, '-frames:v', '1', '-vf', "scale=w='min(2560,iw)':h='min(2560,ih)':force_original_aspect_ratio=decrease", '-map_metadata', '-1', '-pix_fmt', 'yuvj420p', '-q:v', '3', out])
      .catch(e => { throw new Error(/^ffmpeg is needed/.test(e.message) ? 'ffmpeg is needed to prepare that photo. Install ffmpeg, or choose the photo under Theme on Relay\'s dashboard.' : 'That file could not be read as a photo.'); });
    return readFileSync(out);
  } finally { rmSync(out, { force: true }); }
}
// Whether the file holds only what a JPEG needs to be drawn: no EXIF, XMP, comments, thumbnails or extra images, no unknown
// parts, nothing between or after the picture data, and not oversized.
export function cleanJpeg(b) {
  if (b.length > 5 * 1024 * 1024 || b[0] !== 0xff || b[1] !== 0xd8) return false;
  let i = 2, scans = 0;
  while (i + 1 < b.length) {
    if (b[i] !== 0xff) return false;
    const kind = b[i + 1];
    if (kind === 0xd9) return scans > 0 && i + 2 === b.length;
    if (i + 4 > b.length) return false;
    const size = b.readUInt16BE(i + 2), text = b.toString('latin1', i + 4, i + 16);
    if (size < 2) return false;
    const jfif = kind === 0xe0 && text.startsWith('JFIF\0') && size === 16, color = kind === 0xe2 && text === 'ICC_PROFILE\0';
    if (!jfif && !color && ![0xdb, 0xc0, 0xc1, 0xc2, 0xc4, 0xda, 0xdd].includes(kind)) return false;
    i += 2 + size;
    if (kind === 0xda) { scans++; while (i + 1 < b.length && !(b[i] === 0xff && b[i + 1] !== 0 && !(b[i + 1] >= 0xd0 && b[i + 1] <= 0xd7))) i++; }
  }
  return false;
}

// input: a Buffer or the path of a private upload Relay owns. Returns a WebP Buffer.
export async function makeSticker(input, { mimeType, ffmpeg = 'ffmpeg', dir }) {
  if (mimeType === 'image/webp') return Buffer.isBuffer(input) ? input : readFileSync(input);
  if (!/^(image|video)\//.test(mimeType)) throw new Error('A sticker must be made from a picture, GIF or short video');
  const animated = mimeType === 'image/gif' || mimeType.startsWith('video/');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const base = resolve(dir, randomUUID()), source = Buffer.isBuffer(input) ? base + '.in' : input, out = base + '.webp';
  try {
    if (Buffer.isBuffer(input)) writeFileSync(source, input, { mode: 0o600 });
    const fit = 'scale=512:512:force_original_aspect_ratio=decrease:flags=lanczos,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000';
    for (const quality of animated ? [70, 45, 25] : [80, 55, 30]) {
      await run(ffmpeg, ['-v', 'error', '-nostdin', '-y', ...SAFE_INPUT, '-i', source, ...(animated ? ['-t', '6', '-vf', 'fps=15,' + fit, '-loop', '0'] : ['-frames:v', '1', '-vf', fit]),
        '-an', '-c:v', 'libwebp', '-q:v', String(quality), '-compression_level', '6', out]);
      if (!existsSync(out)) throw new Error('Could not make a sticker from that file');
      const webp = readFileSync(out);
      if (webp.length <= (animated ? STICKER_LIMIT.animated : STICKER_LIMIT.still)) return webp;
    }
    throw new Error('That file is too detailed to fit WhatsApp\'s sticker size limit; try a simpler or shorter one.');
  } finally {
    for (const f of [Buffer.isBuffer(input) ? source : null, out]) if (f) try { rmSync(f, { force: true }); } catch {}
  }
}
