import type { ApiRequest, ApiResponse } from './_lib/http.js';
import { getClientIp, readJsonBody, sendJson, verifyCsrfProtection } from './_lib/http.js';
import { cleanPilotName, isPlausibleScore } from './_lib/scoreRules.js';
import { readTopScores, submitScore } from './_lib/scores.js';

// Sand Run arcade leaderboard: GET returns the top pilots, POST records a finished run.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const method = (req.method || 'GET').toUpperCase();
  res.setHeader('Cache-Control', 'no-store');

  if (method === 'GET') {
    try {
      const board = await readTopScores();
      return sendJson(res, 200, { ok: true, ...board });
    } catch (error) {
      console.error('Score board load error:', error);
      return sendJson(res, 503, { ok: false, error: 'Score board is unavailable right now.' });
    }
  }

  if (method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!verifyCsrfProtection(req)) {
    return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await readJsonBody(req, 4 * 1024);
    body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid request body.' });
  }

  const name = cleanPilotName(body.name);
  if (!name) {
    return sendJson(res, 400, { ok: false, error: 'Pilot name must be 2–16 characters.' });
  }
  if (!isPlausibleScore(body.score, body.durationMs)) {
    return sendJson(res, 400, { ok: false, error: 'That score could not be verified.' });
  }

  try {
    const result = await submitScore(name, body.score, getClientIp(req));
    if (result.limited) {
      return sendJson(res, 429, {
        ok: false,
        error: 'Too many runs submitted. Try again in a minute.',
        shared: result.shared,
        scores: result.scores,
      });
    }
    return sendJson(res, 200, {
      ok: true,
      shared: result.shared,
      scores: result.scores,
      rank: result.rank,
    });
  } catch (error) {
    console.error('Score submit error:', error);
    return sendJson(res, 503, { ok: false, error: 'Score board is unavailable right now.' });
  }
}
