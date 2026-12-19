import fs from 'node:fs';
import path from 'node:path';
import type { PortfolioData } from '../../src/types/portfolio.js';
import type { UploadFolder } from './validation.js';

const MAIN_CONTENT_PATH = 'src/content/portfolio.json';
const LOCAL_MAIN_FILE = path.resolve(process.cwd(), MAIN_CONTENT_PATH);
const LOCAL_DRAFT_FILE = path.resolve(process.cwd(), '.cms-state/portfolio.draft.json');
const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'public/uploads');

export interface StorageReadResult {
  data: PortfolioData;
  sha?: string;
  hasUnpublishedChanges: boolean;
  storageMode: 'github' | 'local';
  branch: string;
}

interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  mainBranch: string;
  draftBranch: string;
}

function getGitHubConfig(): GitHubConfig | null {
  const token = process.env.GITHUB_TOKEN?.trim();
  const owner = process.env.GITHUB_OWNER?.trim();
  const repo = process.env.GITHUB_REPO?.trim();
  if (!token || !owner || !repo) return null;

  return {
    token,
    owner,
    repo,
    mainBranch: process.env.GITHUB_MAIN_BRANCH?.trim() || 'main',
    draftBranch: process.env.GITHUB_DRAFT_BRANCH?.trim() || 'draft',
  };
}

async function githubFetch(
  cfg: GitHubConfig,
  endpoint: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}${endpoint}`;
  return fetch(url, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'bismoy-portfolio-cms',
      ...(init.headers || {}),
    },
  });
}

async function ensureDraftBranchExists(cfg: GitHubConfig): Promise<boolean> {
  const checkDraft = await githubFetch(
    cfg,
    `/git/ref/heads/${encodeURIComponent(cfg.draftBranch)}`
  );
  if (checkDraft.ok) return true;

  const mainRefRes = await githubFetch(
    cfg,
    `/git/ref/heads/${encodeURIComponent(cfg.mainBranch)}`
  );
  if (!mainRefRes.ok) {
    // Main branch does not exist yet (e.g. brand-new empty repository)
    return false;
  }
  const mainRef = (await mainRefRes.json()) as { object: { sha: string } };
  const createRes = await githubFetch(cfg, '/git/refs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ref: `refs/heads/${cfg.draftBranch}`,
      sha: mainRef.object.sha,
    }),
  });
  if (!createRes.ok && createRes.status !== 422) {
    return false;
  }
  return true;
}

async function readGitHubFile(
  cfg: GitHubConfig,
  filePath: string,
  branch: string
): Promise<{ content: string; sha: string } | null> {
  const res = await githubFetch(
    cfg,
    `/contents/${filePath}?ref=${encodeURIComponent(branch)}`
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub read failed (${res.status}) for ${filePath} on ${branch}`);
  }
  const json = (await res.json()) as { content: string; sha: string };
  const decoded = Buffer.from(json.content.replace(/\n/g, ''), 'base64').toString('utf8');
  return { content: decoded, sha: json.sha };
}

function readLocalJson(filePath: string): PortfolioData {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as PortfolioData;
}

function readLocalPortfolioState(target: 'main' | 'draft'): StorageReadResult {
  const mainData = readLocalJson(LOCAL_MAIN_FILE);
  const draftExists = fs.existsSync(LOCAL_DRAFT_FILE);
  const draftData = draftExists ? readLocalJson(LOCAL_DRAFT_FILE) : mainData;
  const hasUnpublishedChanges =
    draftExists && JSON.stringify(draftData) !== JSON.stringify(mainData);

  return {
    data: target === 'draft' ? draftData : mainData,
    sha:
      target === 'draft'
        ? String(draftData.meta?.version || 1)
        : String(mainData.meta?.version || 1),
    hasUnpublishedChanges,
    storageMode: 'local',
    branch: target,
  };
}

export async function readPortfolioContent(
  target: 'main' | 'draft'
): Promise<StorageReadResult> {
  const gh = getGitHubConfig();

  if (gh) {
    try {
      const draftBranchReady =
        target === 'draft' ? await ensureDraftBranchExists(gh) : true;
      const branch = target === 'draft' ? gh.draftBranch : gh.mainBranch;
      const file = draftBranchReady
        ? await readGitHubFile(gh, MAIN_CONTENT_PATH, branch)
        : null;

      if (file) {
        const mainFile =
          target === 'draft'
            ? await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.mainBranch)
            : file;

        const data = JSON.parse(file.content) as PortfolioData;
        const hasUnpublishedChanges = Boolean(
          !mainFile || file.content.trim() !== mainFile.content.trim()
        );

        return {
          data,
          sha: file.sha,
          hasUnpublishedChanges,
          storageMode: 'github',
          branch,
        };
      }

      // If draft file isn't on GitHub yet, check main branch on GitHub before falling back to local
      if (target === 'draft') {
        const mainFile = await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.mainBranch);
        if (mainFile) {
          return {
            data: JSON.parse(mainFile.content) as PortfolioData,
            sha: undefined,
            hasUnpublishedChanges: false,
            storageMode: 'github',
            branch: gh.draftBranch,
          };
        }
      }

      // GitHub repo does not have src/content/portfolio.json committed yet -> fall back cleanly to local bundled JSON
      const localFallback = readLocalPortfolioState(target);
      return {
        ...localFallback,
        sha: undefined,
        storageMode: 'github',
        branch,
      };
    } catch (err) {
      // For public reads, gracefully fall back to local bundled JSON instead of crashing the site
      if (target === 'main') {
        console.warn('GitHub portfolio read failed, falling back to bundled JSON:', err);
        return readLocalPortfolioState('main');
      }
      throw err;
    }
  }

  return readLocalPortfolioState(target);
}

export async function saveDraftPortfolioContent(
  nextData: PortfolioData,
  expectedSha?: string
): Promise<{ sha: string; updatedAt: string; storageMode: 'github' | 'local' }> {
  const now = new Date().toISOString();
  const stamped: PortfolioData = {
    ...nextData,
    meta: {
      ...(nextData.meta || { publishedAt: now, version: 1 }),
      updatedAt: now,
      version: (nextData.meta?.version || 1) + 1,
    },
  };

  const gh = getGitHubConfig();
  if (gh) {
    const encoded = Buffer.from(JSON.stringify(stamped, null, 2) + '\n', 'utf8').toString('base64');

    // Ensure main branch exists first if repository is brand new
    const mainExists = await githubFetch(
      gh,
      `/git/ref/heads/${encodeURIComponent(gh.mainBranch)}`
    );
    if (!mainExists.ok) {
      const seedMainRes = await githubFetch(gh, `/contents/${MAIN_CONTENT_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `chore: initialize portfolio content on ${gh.mainBranch}`,
          content: encoded,
          branch: gh.mainBranch,
        }),
      });
      if (!seedMainRes.ok) {
        throw new Error(`Failed to initialize "${gh.mainBranch}" on GitHub (${seedMainRes.status}).`);
      }
    }

    await ensureDraftBranchExists(gh);
    const current = await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.draftBranch);
    if (expectedSha && current && current.sha !== expectedSha) {
      const err = new Error('Concurrent edit conflict detected on draft branch. Reload latest draft before saving.');
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }

    const putRes = await githubFetch(cfgOrThrow(gh), `/contents/${MAIN_CONTENT_PATH}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `cms(draft): update portfolio content (${now})`,
        content: encoded,
        branch: gh.draftBranch,
        ...(current?.sha ? { sha: current.sha } : {}),
      }),
    });

    if (putRes.status === 409) {
      const err = new Error('GitHub commit conflict on draft branch. Please reload and try again.');
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }
    if (!putRes.ok) {
      throw new Error(`Failed to commit draft to GitHub (${putRes.status}).`);
    }
    const result = (await putRes.json()) as { content: { sha: string } };
    return { sha: result.content.sha, updatedAt: now, storageMode: 'github' };
  }

  if (process.env.VERCEL === '1') {
    throw new Error('GitHub CMS environment variables are required on Vercel deployments.');
  }

  fs.mkdirSync(path.dirname(LOCAL_DRAFT_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_DRAFT_FILE, JSON.stringify(stamped, null, 2) + '\n', 'utf8');
  return {
    sha: String(stamped.meta.version),
    updatedAt: now,
    storageMode: 'local',
  };
}

function cfgOrThrow(cfg: GitHubConfig | null): GitHubConfig {
  if (!cfg) throw new Error('GitHub not configured.');
  return cfg;
}

export async function publishDraftToMain(): Promise<{
  publishedAt: string;
  storageMode: 'github' | 'local';
}> {
  const now = new Date().toISOString();
  const gh = getGitHubConfig();

  if (gh) {
    await ensureDraftBranchExists(gh);
    const draftFile = await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.draftBranch);
    const parsed = draftFile
      ? (JSON.parse(draftFile.content) as PortfolioData)
      : readLocalPortfolioState('draft').data;
    const stamped: PortfolioData = {
      ...parsed,
      meta: {
        ...(parsed.meta || { version: 1 }),
        updatedAt: now,
        publishedAt: now,
        version: (parsed.meta?.version || 1) + 1,
      },
    };

    const encoded = Buffer.from(JSON.stringify(stamped, null, 2) + '\n', 'utf8').toString('base64');

    if (draftFile) {
      // Update draft stamp first
      await githubFetch(gh, `/contents/${MAIN_CONTENT_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `cms(publish): stamp release (${now})`,
          content: encoded,
          branch: gh.draftBranch,
          sha: draftFile.sha,
        }),
      });
    }

    // Merge draft into main so uploaded assets and content both land on main
    const mergeRes = draftFile
      ? await githubFetch(gh, '/merges', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base: gh.mainBranch,
            head: gh.draftBranch,
            commit_message: `cms(publish): publish portfolio draft to ${gh.mainBranch}`,
          }),
        })
      : null;

    if (!mergeRes || (!mergeRes.ok && mergeRes.status !== 204)) {
      // Fallback or initial seed: commit portfolio.json directly to main
      const mainFile = await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.mainBranch);
      const putMain = await githubFetch(gh, `/contents/${MAIN_CONTENT_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `cms(publish): publish portfolio content (${now})`,
          content: encoded,
          branch: gh.mainBranch,
          ...(mainFile?.sha ? { sha: mainFile.sha } : {}),
        }),
      });
      if (!putMain.ok) {
        throw new Error(`Failed to publish draft to ${gh.mainBranch} (${putMain.status}).`);
      }
    }

    return { publishedAt: now, storageMode: 'github' };
  }

  if (process.env.VERCEL === '1') {
    throw new Error('GitHub CMS environment variables are required on Vercel deployments.');
  }

  const draft = fs.existsSync(LOCAL_DRAFT_FILE)
    ? readLocalJson(LOCAL_DRAFT_FILE)
    : readLocalJson(LOCAL_MAIN_FILE);

  const published: PortfolioData = {
    ...draft,
    meta: {
      ...(draft.meta || { version: 1 }),
      updatedAt: now,
      publishedAt: now,
      version: (draft.meta?.version || 1) + 1,
    },
  };

  fs.writeFileSync(LOCAL_MAIN_FILE, JSON.stringify(published, null, 2) + '\n', 'utf8');
  fs.mkdirSync(path.dirname(LOCAL_DRAFT_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_DRAFT_FILE, JSON.stringify(published, null, 2) + '\n', 'utf8');

  return { publishedAt: now, storageMode: 'local' };
}

export async function discardDraftChanges(): Promise<{
  data: PortfolioData;
  storageMode: 'github' | 'local';
}> {
  const gh = getGitHubConfig();

  if (gh) {
    const mainFile = await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.mainBranch);
    if (!mainFile) {
      return { data: readLocalPortfolioState('main').data, storageMode: 'github' };
    }
    await ensureDraftBranchExists(gh);
    const draftFile = await readGitHubFile(gh, MAIN_CONTENT_PATH, gh.draftBranch);
    const encoded = Buffer.from(mainFile.content, 'utf8').toString('base64');

    const putRes = await githubFetch(gh, `/contents/${MAIN_CONTENT_PATH}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'cms(draft): discard unpublished changes and sync from main',
        content: encoded,
        branch: gh.draftBranch,
        ...(draftFile?.sha ? { sha: draftFile.sha } : {}),
      }),
    });
    if (!putRes.ok) {
      throw new Error('Failed to reset draft branch from main.');
    }
    return { data: JSON.parse(mainFile.content) as PortfolioData, storageMode: 'github' };
  }

  const mainData = readLocalJson(LOCAL_MAIN_FILE);
  if (fs.existsSync(LOCAL_DRAFT_FILE)) {
    fs.unlinkSync(LOCAL_DRAFT_FILE);
  }
  return { data: mainData, storageMode: 'local' };
}

export async function saveUploadedImage(params: {
  folder: UploadFolder;
  safeFilename: string;
  buffer: Buffer;
}): Promise<{ url: string; storageMode: 'github' | 'local' }> {
  const publicUrl = `/uploads/${params.folder}/${params.safeFilename}`;
  const repoFilePath = `public/uploads/${params.folder}/${params.safeFilename}`;
  const gh = getGitHubConfig();

  if (gh) {
    let draftReady = await ensureDraftBranchExists(gh);
    if (!draftReady) {
      const seedEncoded = Buffer.from(
        JSON.stringify(readLocalPortfolioState('main').data, null, 2) + '\n',
        'utf8'
      ).toString('base64');
      await githubFetch(gh, `/contents/${MAIN_CONTENT_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `chore: initialize portfolio content on ${gh.mainBranch}`,
          content: seedEncoded,
          branch: gh.mainBranch,
        }),
      });
      draftReady = await ensureDraftBranchExists(gh);
    }

    const encoded = params.buffer.toString('base64');
    const res = await githubFetch(gh, `/contents/${repoFilePath}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `cms(media): upload ${params.safeFilename}`,
        content: encoded,
        branch: draftReady ? gh.draftBranch : gh.mainBranch,
      }),
    });
    if (!res.ok) {
      throw new Error(`Failed to upload image to GitHub (${res.status}).`);
    }
    return { url: publicUrl, storageMode: 'github' };
  }

  if (process.env.VERCEL === '1') {
    throw new Error('GitHub CMS environment variables are required for media uploads on Vercel.');
  }

  const targetDir = path.resolve(LOCAL_UPLOADS_DIR, params.folder);
  const resolvedPath = path.resolve(targetDir, params.safeFilename);
  if (!resolvedPath.startsWith(LOCAL_UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload path.');
  }

  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(resolvedPath, params.buffer);
  return { url: publicUrl, storageMode: 'local' };
}

/**
 * Reads an uploaded image that the current deployment does not have as a
 * static file yet. Looks on the draft branch first (fresh uploads land
 * there), then on main, then on local disk.
 */
export async function readUploadedImage(
  folder: UploadFolder,
  safeFilename: string
): Promise<Buffer | null> {
  const repoFilePath = `public/uploads/${folder}/${encodeURIComponent(safeFilename)}`;
  const gh = getGitHubConfig();

  if (gh) {
    for (const branch of [gh.draftBranch, gh.mainBranch]) {
      const res = await githubFetch(
        gh,
        `/contents/${repoFilePath}?ref=${encodeURIComponent(branch)}`,
        // The raw media type returns the file bytes directly and has no 1 MB limit
        { headers: { Accept: 'application/vnd.github.raw+json' } }
      );
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      if (res.status !== 404) {
        throw new Error(`GitHub media read failed (${res.status}) on ${branch}`);
      }
    }
    return null;
  }

  const targetDir = path.resolve(LOCAL_UPLOADS_DIR, folder);
  const resolvedPath = path.resolve(targetDir, safeFilename);
  if (!resolvedPath.startsWith(targetDir + path.sep) || !fs.existsSync(resolvedPath)) {
    return null;
  }
  return fs.readFileSync(resolvedPath);
}
