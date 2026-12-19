import type { PortfolioData } from '../../src/types/portfolio.js';

function isNonEmptyString(val: unknown, maxLen = 400): val is string {
  return typeof val === 'string' && val.trim().length > 0 && val.length <= maxLen;
}

function isString(val: unknown, maxLen = 1000): val is string {
  return typeof val === 'string' && val.length <= maxLen;
}

export function isSafeLinkOrAssetUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true; // empty optional URL is allowed
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validatePortfolioPayload(
  raw: unknown
): { valid: true; data: PortfolioData } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Portfolio payload must be a JSON object.' };
  }

  const d = raw as Record<string, unknown>;

  const profile = d.profile as Record<string, unknown> | undefined;
  const hero = d.hero as Record<string, unknown> | undefined;
  const about = d.about as Record<string, unknown> | undefined;
  const contact = d.contact as Record<string, unknown> | undefined;
  const socialLinks = d.socialLinks as Record<string, unknown> | undefined;

  if (!profile || !hero || !about || !contact || !socialLinks) {
    return { valid: false, error: 'Missing required top-level sections.' };
  }

  if (
    !isNonEmptyString(profile.name, 120) ||
    !isNonEmptyString(profile.monogram, 8) ||
    !isNonEmptyString(profile.title, 160) ||
    !isSafeLinkOrAssetUrl(profile.portraitUrl)
  ) {
    return { valid: false, error: 'Invalid profile information or portrait URL.' };
  }

  if (
    !isNonEmptyString(hero.headlineFirst, 80) ||
    !isNonEmptyString(hero.headlineLast, 80) ||
    !Array.isArray(hero.roles) ||
    !isString(hero.summary, 600)
  ) {
    return { valid: false, error: 'Invalid hero configuration.' };
  }

  if (!Array.isArray(about.paragraphs) || !Array.isArray(about.coreExpertise)) {
    return { valid: false, error: 'Invalid about section structure.' };
  }

  if (!Array.isArray(d.statistics) || !Array.isArray(d.skills) || !Array.isArray(d.projects)) {
    return { valid: false, error: 'Statistics, skills, and projects must be arrays.' };
  }

  if (!Array.isArray(d.experience) || !Array.isArray(d.education)) {
    return { valid: false, error: 'Experience and education must be arrays.' };
  }

  for (const proj of d.projects as Array<Record<string, unknown>>) {
    if (!isNonEmptyString(proj.id, 80) || !isNonEmptyString(proj.title, 160)) {
      return { valid: false, error: 'Every project must have an id and title.' };
    }
    if (
      !isSafeLinkOrAssetUrl(proj.imageUrl) ||
      !isSafeLinkOrAssetUrl(proj.githubUrl) ||
      !isSafeLinkOrAssetUrl(proj.liveUrl)
    ) {
      return { valid: false, error: `Invalid URL detected in project "${String(proj.title)}".` };
    }
  }

  if (
    !isSafeLinkOrAssetUrl(socialLinks.github) ||
    !isSafeLinkOrAssetUrl(socialLinks.linkedin) ||
    !isSafeLinkOrAssetUrl(socialLinks.youtube) ||
    !isSafeLinkOrAssetUrl(socialLinks.instagram)
  ) {
    return { valid: false, error: 'Invalid social link URL (only http/https URLs allowed).' };
  }

  if (!isNonEmptyString(contact.email, 160)) {
    return { valid: false, error: 'Contact email is required.' };
  }

  if (Array.isArray(d.certifications)) {
    for (const cert of d.certifications as Array<Record<string, unknown>>) {
      if (!isSafeLinkOrAssetUrl(cert.credentialUrl)) {
        return { valid: false, error: 'Invalid certification credential URL.' };
      }
    }
  }

  return { valid: true, data: raw as PortfolioData };
}

export const ALLOWED_UPLOAD_FOLDERS = ['profile', 'projects', 'other'] as const;
export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export function validateAndDecodeImageUpload(input: {
  filename: unknown;
  mimeType: unknown;
  base64Data: unknown;
  folder: unknown;
}):
  | { ok: true; buffer: Buffer; safeFilename: string; folder: UploadFolder }
  | { ok: false; error: string } {
  if (!ALLOWED_UPLOAD_FOLDERS.includes(input.folder as UploadFolder)) {
    return { ok: false, error: 'Invalid upload folder.' };
  }
  const folder = input.folder as UploadFolder;

  if (typeof input.filename !== 'string' || typeof input.mimeType !== 'string' || typeof input.base64Data !== 'string') {
    return { ok: false, error: 'Missing image metadata or payload.' };
  }

  const allowedTypes: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  const ext = allowedTypes[input.mimeType];
  if (!ext) {
    return { ok: false, error: 'Only JPEG, PNG, and WebP images are permitted.' };
  }

  const cleanBase64 = input.base64Data.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
  const buffer = Buffer.from(cleanBase64, 'base64');

  // Vercel caps request bodies at 4.5 MB and base64 adds ~33%, so keep files <= 3 MB
  const maxBytes = 3 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    return { ok: false, error: 'Image size must be between 1 byte and 3 MB.' };
  }

  // Verify magic bytes so spoofed MIME types cannot slip through
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (
    (input.mimeType === 'image/jpeg' && !isJpeg) ||
    (input.mimeType === 'image/png' && !isPng) ||
    (input.mimeType === 'image/webp' && !isWebp)
  ) {
    return { ok: false, error: 'Image binary header does not match declared file type.' };
  }

  const baseName = input.filename
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'asset';

  const safeFilename = `${baseName}-${Date.now()}${ext}`;
  return { ok: true, buffer, safeFilename, folder };
}
