import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { sendJson } from '../_lib/http.js';
import { getActiveAdminHash, getAuthenticatedSession, getTotpStatus } from '../_lib/auth.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const session = getAuthenticatedSession(req);
  const adminStatus = getActiveAdminHash();

  res.setHeader('Cache-Control', 'no-store');
  return sendJson(res, 200, {
    ok: true,
    authenticated: Boolean(session),
    expiresAt: session ? new Date(session.exp * 1000).toISOString() : null,
    authConfigured: adminStatus.source !== 'unconfigured',
    authSource: adminStatus.source,
    canClaim: adminStatus.source === 'unconfigured' && process.env.VERCEL !== '1',
    totpRequired: getTotpStatus() !== 'disabled',
  });
}
