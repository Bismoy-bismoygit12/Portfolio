import type { ApiRequest, ApiResponse } from './_lib/http.js';
import { sendJson } from './_lib/http.js';
import { getAuthenticatedSession } from './_lib/auth.js';
import { readPortfolioContent } from './_lib/storage.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    const queryPreview = req.query?.preview;
    const wantsDraft = queryPreview === 'draft';
    const session = wantsDraft ? getAuthenticatedSession(req) : null;

    if (wantsDraft && !session) {
      return sendJson(res, 401, {
        ok: false,
        error: 'Authentication required to preview draft content.',
      });
    }

    const result = await readPortfolioContent(wantsDraft ? 'draft' : 'main');
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 200, {
      ok: true,
      mode: wantsDraft ? 'draft' : 'main',
      data: result.data,
    });
  } catch (error) {
    console.error('Portfolio load error:', error);
    return sendJson(res, 500, {
      ok: false,
      error: 'Unable to load portfolio content.',
    });
  }
}
