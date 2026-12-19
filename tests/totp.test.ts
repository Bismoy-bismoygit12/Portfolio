import assert from 'node:assert/strict';
import test from 'node:test';
import {
  decodeBase32,
  encodeBase32,
  generateTotpCode,
  generateTotpSecret,
  verifyTotpCode,
} from '../api/_lib/totp.ts';

// RFC 6238 appendix B test secret (ASCII "12345678901234567890")
const RFC_SECRET = encodeBase32(Buffer.from('12345678901234567890'));

test('base32 round trip', () => {
  assert.equal(RFC_SECRET, 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  assert.equal(decodeBase32(RFC_SECRET)?.toString(), '12345678901234567890');
  assert.equal(decodeBase32('gezd gnbv-gy3t qojq')?.toString(), '1234567890');
  assert.equal(decodeBase32('not base32!'), null);
});

test('matches RFC 6238 SHA1 vectors (last 6 digits)', () => {
  assert.equal(generateTotpCode(RFC_SECRET, 59_000), '287082');
  assert.equal(generateTotpCode(RFC_SECRET, 1111111109_000), '081804');
  assert.equal(generateTotpCode(RFC_SECRET, 1234567890_000), '005924');
  assert.equal(generateTotpCode(RFC_SECRET, 2000000000_000), '279037');
});

test('accepts current and neighbouring steps only', () => {
  const now = 1234567890_000;
  const step = Math.floor(now / 30_000);
  assert.equal(verifyTotpCode(RFC_SECRET, '005924', now), step);
  assert.equal(verifyTotpCode(RFC_SECRET, '005 924', now), step);
  assert.equal(verifyTotpCode(RFC_SECRET, '005924', now + 30_000), step);
  assert.equal(verifyTotpCode(RFC_SECRET, '005924', now - 30_000), step);
  assert.equal(verifyTotpCode(RFC_SECRET, '005924', now + 90_000), null);
  assert.equal(verifyTotpCode(RFC_SECRET, '000000', now), null);
  assert.equal(verifyTotpCode(RFC_SECRET, '5924', now), null);
  assert.equal(verifyTotpCode('', '005924', now), null);
});

test('generated secrets are usable', () => {
  const secret = generateTotpSecret();
  assert.equal(secret.length, 32);
  const code = generateTotpCode(secret);
  assert.ok(code);
  assert.notEqual(verifyTotpCode(secret, code), null);
});
