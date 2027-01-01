// What really leaves the library for a chat theme: the same three labels that a phone sends with one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WebSocketServer } from 'ws';
import makeWASocket, { initAuthCreds, proto } from '@whiskeysockets/baileys';
import { themeMessage } from '../src/chat-themes.js';
import { hideIfUnreadable } from '../src/whatsapp.js';

test('a chat theme leaves with the labels that phones send, and unchanged content', { timeout: 20000 }, async t => {
  const server = new WebSocketServer({ port: 0, host: '127.0.0.1' }); await new Promise(r => server.once('listening', r));
  const sent = [], plain = []; const quiet = () => {};
  const logger = { level: 'trace', child: () => logger, trace: o => { if (o?.xml) sent.push(o.xml); }, debug: quiet, info: quiet, warn: quiet, error: quiet };
  const me = '15550100001@s.whatsapp.net', friend = '15550100002@s.whatsapp.net';
  const sock = makeWASocket({
    logger, waWebSocketUrl: `ws://127.0.0.1:${server.address().port}`,
    auth: { creds: { ...initAuthCreds(), me: { id: '15550100001:4@s.whatsapp.net' } }, keys: { get: async () => ({}), set: async () => {}, transaction: async f => f() } },
    makeSignalRepository: () => ({ lidMapping: { getLIDForPN: async () => null, getPNForLID: async () => null, storeLIDPNMappings: async () => {} }, jidToSignalProtocolAddress: j => j, validateSession: async () => ({ exists: true }), encryptMessage: async ({ data }) => { plain.push(Buffer.from(data)); return { type: 'msg', ciphertext: Buffer.from('x') }; } })
  });
  t.after(() => { sock.end(undefined); server.close(); });
  sock.ev.on('connection.update', () => {});
  await sock.waitForSocketOpen();
  const message = proto.Message.fromObject(themeMessage({ color: 'Pink' }, { at: 1798528676807 })), labels = { additionalAttributes: { type: 'media' }, encMediaType: 'chat_theme' };
  for (const jid of [friend, me]) {
    sent.length = plain.length = 0;
    // The fake server never finishes the login handshake. Baileys 7.4.0+ then refuses the final write with
    // 'Connection Closed' (428), after it has logged the stanza and encrypted the content that this test checks.
    await sock.relayMessage(jid, hideIfUnreadable(message), { messageId: 'T1', participant: { jid, count: 1 }, ...labels })
      .catch(e => { if (e?.output?.statusCode !== 428) throw e; });
    const xml = sent.find(x => x.includes('<message')) || '';
    assert.match(xml, /<message[^>]*type=['"]media['"]/); assert.match(xml, /<enc[^>]*mediatype=['"]chat_theme['"]/); assert.match(xml, /<enc[^>]*decrypt-fail=['"]hide['"]/);
    const bytes = plain[0], got = proto.Message.decode(bytes.subarray(0, bytes.length - bytes.at(-1))), inner = got.deviceSentMessage?.message || got;
    assert.equal(Boolean(got.deviceSentMessage), jid === me);
    assert.deepEqual(Buffer.from(proto.Message.encode(inner).finish()), Buffer.from(proto.Message.encode(message).finish()));
  }
});
