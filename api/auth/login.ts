import type { ApiRequest, ApiResponse } from '../_lib/http.ts';
import { readJsonBody, sendJson, verifyCsrfProtection } from '../_lib/http.ts';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionSetCookieHeader,
  createSessionToken,
  getActiveAdminHash,
  recordLoginFailure,
  verifyAdminEmail,
  verifyPasswordScrypt,
} from '../_lib/auth.ts';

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

  try {
    const body = (await readJsonBody(req, 16 * 1024)) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!verifyAdminEmail(email) || !password || !verifyPasswordScrypt(password, adminStatus.hash)) {
      recordLoginFailure(req);
      return sendJson(res, 401, { ok: false, error: 'Invalid administrator credentials.' });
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
