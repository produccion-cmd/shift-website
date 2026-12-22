import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

// The page only knows the public key, so the test makes its own pair and swaps it in.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));

test('a quote link works as signed and breaks if the amount changes', async () => {
  const pair = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const priv = JSON.stringify(await webcrypto.subtle.exportKey('jwk', pair.privateKey)), { kty, crv, x, y } = await webcrypto.subtle.exportKey('jwk', pair.publicKey);
  const ctx = vm.createContext({ crypto: webcrypto, TextEncoder, Uint8Array, localStorage: { getItem: () => priv } });
  vm.runInContext(cut(read('manager_v2.html'), 'async function _signQuote', '// Pull the folder id'), ctx);
  vm.runInContext(cut(read('SHIFT_quick_quote.html'), 'const _PUB', 'function _b64dec').replace(/const _PUB = .*;/, `const _PUB = ${JSON.stringify({ kty, crv, x, y })};`), ctx);
  const sig = await ctx._signQuote('Ana|99\\namount1000');
  assert.equal(await ctx._valid('Ana|99\\namount1000', sig), true);
  assert.equal(await ctx._valid('Ana|99\\namount1', sig), false);
  assert.equal(await ctx._valid('Ana|99\\namount1000', ''), false);
});
test('the public page carries no private key', () => assert.doesNotMatch(read('SHIFT_quick_quote.html') + read('manager_v2.html'), /"d":|SHIFTportal#/));
