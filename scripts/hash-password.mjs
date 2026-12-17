import crypto from 'node:crypto';
import readline from 'node:readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Enter new Admin CMS password (min 8 chars): ', (password) => {
  rl.close();
  const trimmed = password.trim();
  if (trimmed.length < 8) {
    console.error('Error: Password must be at least 8 characters long.');
    process.exit(1);
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(trimmed, salt, 64).toString('hex');
  console.log('\nAdd this to your .env and Vercel Environment Variables:\n');
  console.log(`ADMIN_PASSWORD_HASH="scrypt$${salt}$${derived}"\n`);
});
