import type { PortfolioData } from '../../types/portfolio';

export interface SessionStatus {
  authenticated: boolean;
  expiresAt: string | null;
  authConfigured: boolean;
  authSource: 'env' | 'claimed' | 'unconfigured';
  canClaim: boolean;
  totpRequired?: boolean;
}

export interface DraftLoadResponse {
  data: PortfolioData;
  sha?: string;
  hasUnpublishedChanges: boolean;
  storageMode: 'github' | 'local';
  branch: string;
}

const HEADERS = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

export async function fetchSessionStatus(): Promise<SessionStatus> {
  const res = await fetch('/api/auth/session', { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Failed to verify session.');
  }
  return json as SessionStatus;
}

export async function loginAdmin(email: string, password: string, code?: string): Promise<void> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ email, password, code }),
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Login failed.');
  }
}

export async function claimAdminPassword(email: string, password: string): Promise<void> {
  const res = await fetch('/api/auth/claim', {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Failed to configure password.');
  }
}

export async function logoutAdmin(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: HEADERS,
  });
}

export async function loadAdminDraft(): Promise<DraftLoadResponse> {
  const res = await fetch('/api/admin/content', { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Unable to load draft content.');
  }
  return json as DraftLoadResponse;
}

export async function saveAdminDraft(
  data: PortfolioData,
  expectedSha?: string
): Promise<{ sha: string; updatedAt: string; storageMode: 'github' | 'local' }> {
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: HEADERS,
    body: JSON.stringify({ data, expectedSha }),
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Failed to save draft.');
  }
  return json;
}

export async function publishAdminDraft(): Promise<{
  publishedAt: string;
  storageMode: 'github' | 'local';
}> {
  const res = await fetch('/api/admin/publish', {
    method: 'POST',
    headers: HEADERS,
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Failed to publish draft.');
  }
  return json;
}

export async function discardAdminDraft(): Promise<{ data: PortfolioData }> {
  const res = await fetch('/api/admin/discard', {
    method: 'POST',
    headers: HEADERS,
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Failed to discard draft.');
  }
  return json;
}

export async function uploadAdminImage(
  file: File,
  folder: 'profile' | 'projects' | 'other'
): Promise<string> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are supported.');
  }
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Maximum image size is 3 MB.');
  }

  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type,
      base64Data,
      folder,
    }),
  });

  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Upload failed.');
  }
  return json.url as string;
}
