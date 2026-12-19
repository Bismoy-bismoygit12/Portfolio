import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { readJsonBody, sendJson, verifyCsrfProtection } from '../_lib/http.js';
import { getAuthenticatedSession } from '../_lib/auth.js';
import { saveUploadedImage } from '../_lib/storage.js';
import { validateAndDecodeImageUpload } from '../_lib/validation.js';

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
    const body = (await readJsonBody(req, 5 * 1024 * 1024)) as Record<string, unknown>;
    const decoded = validateAndDecodeImageUpload({
      filename: body.filename,
      mimeType: body.mimeType,
      base64Data: body.base64Data,
      folder: body.folder,
    });

    if (!decoded.ok) {
      return sendJson(res, 400, { ok: false, error: decoded.error });
    }

    const uploaded = await saveUploadedImage({
      folder: decoded.folder,
      safeFilename: decoded.safeFilename,
      buffer: decoded.buffer,
    });

    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 200, {
      ok: true,
      url: uploaded.url,
      storageMode: uploaded.storageMode,
    });
  } catch (error) {
    console.error('CMS image upload error:', error);
    return sendJson(res, 500, {
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to upload image.',
    });
  }
}
