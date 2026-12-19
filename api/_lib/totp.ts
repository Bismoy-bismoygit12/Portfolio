import crypto from 'node:crypto';

// Time-based one-time passwords (RFC 6238) as used by Google Authenticator:
// HMAC-SHA1, 6 digits, 30 second steps, base32 shared secret.

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const STEP_SECONDS = 30;
const DIGITS = 6;
// Accept the previous and next step too, so a slightly wrong phone clock still works.
const WINDOW_STEPS = 1;

export function encodeBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function decodeBase32(input: string): Buffer | null {
  const cleaned = input.replace(/[\s-]/g, '').replace(/=+$/, '').toUpperCase();
  if (!cleaned) return null;
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) return null;
    value = ((value << 5) | idx) & 0xfff;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return encodeBase32(crypto.randomBytes(20));
}

function hotp(key: Buffer, counter: number): string {
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 10 ** DIGITS).padStart(DIGITS, '0');
}

export function generateTotpCode(secretBase32: string, nowMs: number = Date.now()): string | null {
  const key = decodeBase32(secretBase32);
  if (!key || key.length === 0) return null;
  return hotp(key, Math.floor(nowMs / 1000 / STEP_SECONDS));
}

/**
 * Returns the matched time step when the code is valid, otherwise null.
 * The caller can remember the step to refuse a second use of the same code.
 */
export function verifyTotpCode(
  secretBase32: string,
  code: string,
  nowMs: number = Date.now()
): number | null {
  const key = decodeBase32(secretBase32);
  if (!key || key.length === 0) return null;
  const normalized = code.replace(/\s/g, '');
  if (!/^\d{6}$/.test(normalized)) return null;

  const provided = Buffer.from(normalized);
  const currentStep = Math.floor(nowMs / 1000 / STEP_SECONDS);
  let matched: number | null = null;
  for (let delta = -WINDOW_STEPS; delta <= WINDOW_STEPS; delta += 1) {
    const step = currentStep + delta;
    if (step < 0) continue;
    const expected = Buffer.from(hotp(key, step));
    if (crypto.timingSafeEqual(provided, expected) && matched === null) {
      matched = step;
    }
  }
  return matched;
}

export function buildOtpAuthUrl(secretBase32: string, account: string, issuer: string): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`;
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: 'SHA1',
    digits: String(DIGITS),
    period: String(STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}
