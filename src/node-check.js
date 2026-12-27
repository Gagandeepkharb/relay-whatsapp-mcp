// Which Node.js this computer runs, compared with the versions this Relay release was tested with.
// src/node-versions.json is kept up to date by scripts/node-update.mjs. This file must also load on old Node versions.
import { readFileSync } from 'node:fs';

export const MIN_NODE = [22, 13];
export const NODE_VERSIONS = JSON.parse(readFileSync(new URL('./node-versions.json', import.meta.url), 'utf8'));
const parts = version => String(version).split('.').map(Number);

export function nodeSupported(version = process.versions.node) {
  const [major, minor] = parts(version);
  return major > MIN_NODE[0] || (major === MIN_NODE[0] && minor >= MIN_NODE[1]);
}
export const howToUpdate = (env = process.env) => env.TERMUX_VERSION ? 'Run: pkg upgrade && pkg install nodejs-lts' : `Install Node.js ${NODE_VERSIONS.default} from https://nodejs.org, then open a new terminal and run the same command again.`;
export const tooOld = (version = process.versions.node, env = process.env) => `Relay needs Node.js ${MIN_NODE.join('.')} or newer, and this computer has ${version}.\n${howToUpdate(env)}`;

// A short remark when a newer version is worth installing, or '' when there is nothing to say.
export function nodeNotice(version = process.versions.node, { versions = NODE_VERSIONS, today = new Date().toISOString().slice(0, 10) } = {}) {
  const [major, minor, patch] = parts(version), line = versions.lines[major];
  if (!line) return major > Math.max(...Object.keys(versions.lines).map(Number)) ? '' : `Node.js ${major} no longer gets security fixes; ${versions.default} is recommended`;
  if (line.end <= today) return `Node.js ${major} no longer gets security fixes; ${versions.default} is recommended`;
  const [, m, p] = parts(line.latest);
  return m > minor || (m === minor && p > patch) ? `Node.js ${line.latest} is available` : '';
}
