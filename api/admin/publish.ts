import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { sendJson, verifyCsrfProtection } from '../_lib/http.js';
import { getAuthenticatedSession } from '../_lib/auth.js';
import { publishDraftToMain } from '../_lib/storage.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!verifyCsrfProtection(req)) {
    return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
  }

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized. Please sign in.' });
  }

  try {
    const result = await publishDraftToMain();
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 200, {
      ok: true,
      publishedAt: result.publishedAt,
      storageMode: result.storageMode,
    });
  } catch (error) {
    console.error('CMS publish error:', error);
    return sendJson(res, 500, {
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to publish draft.',
    });
  }
}
