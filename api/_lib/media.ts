import { ALLOWED_UPLOAD_FOLDERS, type UploadFolder } from './validation.js';

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export interface UploadRequest {
  folder: UploadFolder;
  filename: string;
  contentType: string;
}

/**
 * Validates the folder and file name of a /uploads/<folder>/<file> request.
 * Only plain image file names inside the known upload folders are accepted,
 * so the media endpoint can never be used to read anything else from the repo.
 */
export function parseUploadRequest(folder: unknown, filename: unknown): UploadRequest | null {
  if (typeof folder !== 'string' || typeof filename !== 'string') return null;
  if (!ALLOWED_UPLOAD_FOLDERS.includes(folder as UploadFolder)) return null;
  if (filename.length > 120) return null;

  const match = /^[A-Za-z0-9][A-Za-z0-9._-]*\.([A-Za-z0-9]+)$/.exec(filename);
  if (!match || filename.includes('..')) return null;

  const contentType = CONTENT_TYPES[match[1].toLowerCase()];
  if (!contentType) return null;

  return { folder: folder as UploadFolder, filename, contentType };
}
