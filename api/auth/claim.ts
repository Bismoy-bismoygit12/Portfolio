import type { ApiRequest, ApiResponse } from '../_lib/http.ts';
import { readJsonBody, sendJson, verifyCsrfProtection } from '../_lib/http.ts';
import {
  claimInitialAdminPassword,
  createSessionSetCookieHeader,
  createSessionToken,
  verifyAdminEmail,
} from '../_lib/auth.ts';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!verifyCsrfProtection(req)) {
    return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
  }

  try {
    const body = (await readJsonBody(req, 16 * 1024)) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email : '';
    if (!verifyAdminEmail(email)) {
      return sendJson(res, 403, { ok: false, error: 'Unauthorized administrator email.' });
    }

    const password = typeof body.password === 'string' ? body.password : '';
    const result = claimInitialAdminPassword(password);

    if (!result.ok) {
      return sendJson(res, 400, { ok: false, error: result.error });
    }

    const token = createSessionToken();
    res.setHeader('Set-Cookie', createSessionSetCookieHeader(req, token));
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 200, { ok: true });
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid setup payload.' });
  }
}
