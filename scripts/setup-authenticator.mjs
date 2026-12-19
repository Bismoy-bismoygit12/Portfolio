import crypto from 'node:crypto';

// Generates the shared key for Google Authenticator (TOTP, RFC 6238).
// Usage: node scripts/setup-authenticator.mjs [account-label]

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function encodeBase32(bytes) {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

const secret = encodeBase32(crypto.randomBytes(20));
const account = process.argv[2] || 'admin';
const issuer = 'Portfolio CMS';
const url =
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}` +
  `?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;

console.log('\n1. Open Google Authenticator, tap "+", choose "Enter a setup key".');
console.log(`   Account: ${issuer} (${account})`);
console.log(`   Key:     ${secret.match(/.{1,4}/g).join(' ')}`);
console.log('   Type:    Time based\n');
console.log('   (Or turn this link into a QR code with a tool you trust and scan it:)');
console.log(`   ${url}\n`);
console.log('2. Add this to your .env and Vercel Environment Variables, then redeploy:\n');
console.log(`ADMIN_TOTP_SECRET="${secret}"\n`);
console.log('Keep this key private. Anyone who has it can generate valid codes.\n');
