import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { readJsonBody, sendJson, verifyCsrfProtection } from '../_lib/http.js';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionSetCookieHeader,
  createSessionToken,
  getActiveAdminHash,
  getTotpStatus,
  recordLoginFailure,
  verifyAdminEmail,
  verifyAdminTotp,
  verifyPasswordScrypt,
} from '../_lib/auth.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!verifyCsrfProtection(req)) {
    return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
  }

  const rateCheck = checkLoginRateLimit(req);
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds || 900));
    return sendJson(res, 429, {
      ok: false,
      error: `Too many failed login attempts. Try again in ${Math.ceil(
        (rateCheck.retryAfterSeconds || 900) / 60
      )} minutes.`,
    });
  }

  const adminStatus = getActiveAdminHash();
  if (!adminStatus.hash) {
    return sendJson(res, 412, {
      ok: false,
      error: 'Admin password has not been configured yet.',
    });
  }

  const totpStatus = getTotpStatus();
  if (totpStatus === 'misconfigured') {
    return sendJson(res, 412, {
      ok: false,
      error: 'ADMIN_TOTP_SECRET is not a valid authenticator key. Generate a new one with node scripts/setup-authenticator.mjs.',
    });
  }

  try {
    const body = (await readJsonBody(req, 16 * 1024)) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const code = typeof body.code === 'string' ? body.code : '';

    if (!verifyAdminEmail(email) || !password || !verifyPasswordScrypt(password, adminStatus.hash)) {
      recordLoginFailure(req);
      return sendJson(res, 401, { ok: false, error: 'Invalid administrator credentials.' });
    }

    // Checked only after the password, so a wrong code never reveals more than a wrong password.
    if (totpStatus === 'enabled' && !verifyAdminTotp(code)) {
      recordLoginFailure(req);
      return sendJson(res, 401, {
        ok: false,
        error: 'Invalid authenticator code. Enter the current 6-digit code from Google Authenticator.',
      });
    }

    clearLoginFailures(req);
    const token = createSessionToken();
    res.setHeader('Set-Cookie', createSessionSetCookieHeader(req, token));
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 200, { ok: true });
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid login payload.' });
  }
}
