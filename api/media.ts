import type { ApiRequest, ApiResponse } from './_lib/http.js';
import { sendJson } from './_lib/http.js';
import { parseUploadRequest } from './_lib/media.js';
import { readUploadedImage } from './_lib/storage.js';

/**
 * Serves uploaded images that are not part of the current deployment yet.
 *
 * CMS uploads are committed to the GitHub draft branch, so they only become
 * static files after a publish and a redeploy. vercel.json sends /uploads/*
 * requests here when no static file matches, which makes a fresh upload
 * visible straight away in the admin preview and on the live site.
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const parsed = parseUploadRequest(req.query?.folder, req.query?.file);
  if (!parsed) {
    return sendJson(res, 404, { ok: false, error: 'Not found' });
  }

  try {
    const buffer = await readUploadedImage(parsed.folder, parsed.filename);
    if (!buffer) {
      res.setHeader('Cache-Control', 'no-store');
      return sendJson(res, 404, { ok: false, error: 'Not found' });
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', parsed.contentType);
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Upload file names carry a timestamp, so a given URL never changes content
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    res.end(method === 'HEAD' ? undefined : buffer);
  } catch (error) {
    console.error('Media read error:', error);
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 502, { ok: false, error: 'Unable to load image.' });
  }
}
