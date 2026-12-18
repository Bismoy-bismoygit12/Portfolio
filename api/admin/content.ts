import type { ApiRequest, ApiResponse } from '../_lib/http.ts';
import { readJsonBody, sendJson, verifyCsrfProtection } from '../_lib/http.ts';
import { getAuthenticatedSession } from '../_lib/auth.ts';
import { readPortfolioContent, saveDraftPortfolioContent } from '../_lib/storage.ts';
import { validatePortfolioPayload } from '../_lib/validation.ts';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized. Please sign in.' });
  }

  const method = (req.method || 'GET').toUpperCase();

  if (method === 'GET') {
    try {
      const draft = await readPortfolioContent('draft');
      res.setHeader('Cache-Control', 'no-store');
      return sendJson(res, 200, {
        ok: true,
        data: draft.data,
        sha: draft.sha,
        hasUnpublishedChanges: draft.hasUnpublishedChanges,
        storageMode: draft.storageMode,
        branch: draft.branch,
      });
    } catch (error) {
      console.error('CMS read error:', error);
      return sendJson(res, 500, {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to load draft content.',
      });
    }
  }

  if (method === 'PUT') {
    if (!verifyCsrfProtection(req)) {
      return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
    }

    try {
      const body = (await readJsonBody(req, 2 * 1024 * 1024)) as {
        data?: unknown;
        expectedSha?: string;
      };

      const validation = validatePortfolioPayload(body.data);
      if (!validation.valid) {
        return sendJson(res, 400, { ok: false, error: validation.error });
      }

      const saved = await saveDraftPortfolioContent(validation.data, body.expectedSha);
      res.setHeader('Cache-Control', 'no-store');
      return sendJson(res, 200, {
        ok: true,
        sha: saved.sha,
        updatedAt: saved.updatedAt,
        storageMode: saved.storageMode,
      });
    } catch (error) {
      const statusCode =
        (error as Error & { statusCode?: number }).statusCode === 409 ? 409 : 500;
      console.error('CMS save draft error:', error);
      return sendJson(res, statusCode, {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to save draft.',
      });
    }
  }

  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}
