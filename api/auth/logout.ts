import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { sendJson, verifyCsrfProtection } from '../_lib/http.js';
import { clearSessionSetCookieHeader } from '../_lib/auth.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!verifyCsrfProtection(req)) {
    return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
  }

  res.setHeader('Set-Cookie', clearSessionSetCookieHeader(req));
  res.setHeader('Cache-Control', 'no-store');
  return sendJson(res, 200, { ok: true });
}
