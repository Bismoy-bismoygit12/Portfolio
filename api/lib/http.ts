import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  cookies?: Record<string, string>;
  ip?: string;
  protocol?: string;
  secure?: boolean;
}

export interface ApiResponse extends ServerResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function isHttpsRequest(req: ApiRequest): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

export function buildSessionCookie(
  name: string,
  value: string,
  maxAgeSeconds: number,
  req: ApiRequest
): string {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const isLocalhost = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const https = isHttpsRequest(req);

  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
  ];

  if (https) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else if (isLocalhost) {
    parts.push('SameSite=Lax');
  } else {
    parts.push('SameSite=Lax');
  }

  return parts.join('; ');
}

export function verifyCsrfProtection(req: ApiRequest): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'XMLHttpRequest') {
    return false;
  }

  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.length > 0) {
    try {
      const originUrl = new URL(origin);
      const expectedHost = String(
        req.headers['x-forwarded-host'] || req.headers.host || ''
      ).split(',')[0].trim();
      if (expectedHost && originUrl.host !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  if (typeof (res as ApiResponse).status === 'function' && typeof (res as ApiResponse).json === 'function') {
    (res as ApiResponse).status(statusCode).json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req: ApiRequest, maxBytes = 8 * 1024 * 1024): Promise<unknown> {
  if (req.body !== undefined) {
    return req.body;
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}
