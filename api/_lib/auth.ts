import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ApiRequest } from './http.js';
import { buildSessionCookie, getClientIp, parseCookies } from './http.js';
import { decodeBase32, verifyTotpCode } from './totp.js';

export const SESSION_COOKIE_NAME = 'bismoy_cms_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 4; // 4 hours

const fallbackSigningKey = crypto.randomBytes(32).toString('hex');
const STATE_DIR = path.resolve(process.cwd(), '.cms-state');
const CLAIM_HASH_FILE = path.join(STATE_DIR, 'admin-hash.json');

interface RateLimitRecord {
  failures: number;
  resetAt: number;
}

const loginAttempts = new Map<string, RateLimitRecord>();
const MAX_LOGIN_FAILURES = 5;
const RATE_WINDOW_MS = 15 * 60 * 1000;

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getSigningSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;

  // Serverless functions do not share memory, so a per-process random key would
  // make a cookie signed by /api/auth/login unverifiable in /api/admin/*.
  // Derive a stable key from the configured admin hash instead.
  const adminHash = getActiveAdminHash().hash;
  if (adminHash) {
    return crypto
      .createHash('sha256')
      .update(`bismoy-cms-session:${adminHash}`)
      .digest('hex');
  }
  return fallbackSigningKey;
}

export function getExpectedAdminEmail(): string {
  return (process.env.ADMIN_EMAIL?.trim() || 'bismoybalaxyz@gmail.com').toLowerCase();
}

export function verifyAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const expected = getExpectedAdminEmail();
  const a = Buffer.from(normalized);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.trim().split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function readClaimedHash(): string | null {
  try {
    if (!fs.existsSync(CLAIM_HASH_FILE)) return null;
    const raw = fs.readFileSync(CLAIM_HASH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as { hash?: string };
    return typeof parsed.hash === 'string' && parsed.hash.startsWith('scrypt$')
      ? parsed.hash
      : null;
  } catch {
    return null;
  }
}

export function getActiveAdminHash(): { hash: string | null; source: 'env' | 'claimed' | 'unconfigured' } {
  // Tolerate a value pasted with its surrounding quotes (common in host dashboards)
  const envHash = stripWrappingQuotes(process.env.ADMIN_PASSWORD_HASH || '');
  if (envHash && envHash.startsWith('scrypt$')) {
    return { hash: envHash, source: 'env' };
  }
  const claimed = readClaimedHash();
  if (claimed) {
    return { hash: claimed, source: 'claimed' };
  }
  return { hash: null, source: 'unconfigured' };
}

export function claimInitialAdminPassword(password: string): { ok: boolean; error?: string } {
  const active = getActiveAdminHash();
  if (active.source !== 'unconfigured') {
    return { ok: false, error: 'Admin password is already configured.' };
  }
  if (process.env.VERCEL === '1') {
    return {
      ok: false,
      error: 'On Vercel deployment, configure ADMIN_PASSWORD_HASH in environment variables.',
    };
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }
  const hashed = hashPasswordScrypt(password);
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(
    CLAIM_HASH_FILE,
    JSON.stringify({ hash: hashed, claimedAt: new Date().toISOString() }, null, 2),
    { mode: 0o600 }
  );
  return { ok: true };
}

export type TotpStatus = 'disabled' | 'enabled' | 'misconfigured';

function getTotpSecret(): string {
  return stripWrappingQuotes(process.env.ADMIN_TOTP_SECRET || '');
}

/**
 * Google Authenticator is required as soon as ADMIN_TOTP_SECRET is set.
 * A value that is set but unusable counts as misconfigured, and login is
 * refused instead of silently falling back to password only.
 */
export function getTotpStatus(): TotpStatus {
  const secret = getTotpSecret();
  if (!secret) return 'disabled';
  const key = decodeBase32(secret);
  return key && key.length >= 10 ? 'enabled' : 'misconfigured';
}

// Best effort on serverless, where each instance has its own memory.
let lastAcceptedTotpStep = -1;

export function verifyAdminTotp(code: string): boolean {
  if (getTotpStatus() !== 'enabled') return false;
  const step = verifyTotpCode(getTotpSecret(), code);
  if (step === null) return false;
  // A code works once: refuse it, and any older one, after it has been used.
  if (step <= lastAcceptedTotpStep) return false;
  lastAcceptedTotpStep = step;
  return true;
}

export function checkLoginRateLimit(req: ApiRequest): { allowed: boolean; retryAfterSeconds?: number } {
  const ip = getClientIp(req);
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt <= now) {
    return { allowed: true };
  }
  if (record.failures >= MAX_LOGIN_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { allowed: true };
}

export function recordLoginFailure(req: ApiRequest): void {
  const ip = getClientIp(req);
  const now = Date.now();
  const current = loginAttempts.get(ip);
  if (!current || current.resetAt <= now) {
    loginAttempts.set(ip, { failures: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    current.failures += 1;
  }
}

export function clearLoginFailures(req: ApiRequest): void {
  loginAttempts.delete(getClientIp(req));
}

export interface SessionPayload {
  sub: 'admin';
  iat: number;
  exp: number;
}

export function createSessionToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: 'admin',
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx === -1) return null;

  const encoded = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (parsed.sub !== 'admin' || typeof parsed.exp !== 'number' || parsed.exp <= now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthenticatedSession(req: ApiRequest): SessionPayload | null {
  const cookies = req.cookies || parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
}

export function createSessionSetCookieHeader(req: ApiRequest, token: string): string {
  return buildSessionCookie(SESSION_COOKIE_NAME, token, SESSION_TTL_SECONDS, req);
}

export function clearSessionSetCookieHeader(req: ApiRequest): string {
  return buildSessionCookie(SESSION_COOKIE_NAME, '', 0, req);
}
