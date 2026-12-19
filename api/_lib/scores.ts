import fs from 'node:fs';
import path from 'node:path';
import { BOARD_SIZE, rankScores, type ScoreEntry } from './scoreRules.js';

/**
 * Sand Run leaderboard storage.
 *
 * - Upstash Redis (REST) when its env variables are set. This is what Vercel uses,
 *   because serverless functions cannot keep files between requests.
 * - A local JSON file for `npm run dev` / self-hosting.
 * - Nothing on Vercel without Redis: the API then reports `shared: false` and the
 *   browser keeps scores on the visitor's own device.
 */

const REDIS_KEY = 'sandrun:scores';
const KEEP_ENTRIES = 100;
const SUBMITS_PER_MINUTE = 12;
const LOCAL_FILE = path.resolve(process.cwd(), '.cms-state/arcade-scores.json');

export interface ScoreBoard {
  shared: boolean;
  scores: ScoreEntry[];
}

export interface SubmitResult extends ScoreBoard {
  rank: number | null;
  limited: boolean;
}

interface RedisConfig {
  url: string;
  token: string;
}

function getRedisConfig(): RedisConfig | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export function getScoreStorageMode(): 'redis' | 'file' | 'none' {
  if (getRedisConfig()) return 'redis';
  return process.env.VERCEL ? 'none' : 'file';
}

async function redisPipeline(cfg: RedisConfig, commands: (string | number)[][]): Promise<unknown[]> {
  const response = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Redis request failed with status ${response.status}`);
  }
  const payload = (await response.json()) as { result?: unknown; error?: string }[];
  if (!Array.isArray(payload) || payload.length !== commands.length) {
    throw new Error('Unexpected Redis response');
  }
  return payload.map((item) => {
    if (item?.error) throw new Error(`Redis error: ${item.error}`);
    return item?.result;
  });
}

function parseWithScores(raw: unknown): ScoreEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: ScoreEntry[] = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const name = String(raw[i]);
    const score = Number(raw[i + 1]);
    if (name && Number.isFinite(score)) entries.push({ name, score });
  }
  return entries;
}

function readLocalFile(): ScoreEntry[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
    return Array.isArray(parsed) ? rankScores(parsed as ScoreEntry[], KEEP_ENTRIES) : [];
  } catch {
    return [];
  }
}

function writeLocalFile(entries: ScoreEntry[]): void {
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(entries, null, 2));
}

const localRateWindow = new Map<string, { count: number; resetAt: number }>();

function checkLocalRateLimit(ip: string): boolean {
  const now = Date.now();
  if (localRateWindow.size > 5000) localRateWindow.clear();
  const entry = localRateWindow.get(ip);
  if (!entry || entry.resetAt <= now) {
    localRateWindow.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= SUBMITS_PER_MINUTE;
}

export async function readTopScores(): Promise<ScoreBoard> {
  const redis = getRedisConfig();
  if (redis) {
    const [top] = await redisPipeline(redis, [
      ['ZREVRANGE', REDIS_KEY, 0, BOARD_SIZE - 1, 'WITHSCORES'],
    ]);
    return { shared: true, scores: parseWithScores(top) };
  }
  if (getScoreStorageMode() === 'none') {
    return { shared: false, scores: [] };
  }
  return { shared: true, scores: readLocalFile().slice(0, BOARD_SIZE) };
}

/** Saves a run (already validated by the caller) and returns the fresh board. */
export async function submitScore(name: string, score: number, ip: string): Promise<SubmitResult> {
  const redis = getRedisConfig();
  if (redis) {
    const rateKey = `sandrun:rate:${ip}`;
    const [, count] = await redisPipeline(redis, [
      ['SET', rateKey, 0, 'EX', 60, 'NX'],
      ['INCR', rateKey],
    ]);
    if (Number(count) > SUBMITS_PER_MINUTE) {
      const board = await readTopScores();
      return { ...board, rank: null, limited: true };
    }
    // GT keeps a pilot's best run: a lower score never replaces a higher one.
    const [, , rank, top] = await redisPipeline(redis, [
      ['ZADD', REDIS_KEY, 'GT', score, name],
      ['ZREMRANGEBYRANK', REDIS_KEY, 0, -(KEEP_ENTRIES + 1)],
      ['ZREVRANK', REDIS_KEY, name],
      ['ZREVRANGE', REDIS_KEY, 0, BOARD_SIZE - 1, 'WITHSCORES'],
    ]);
    return {
      shared: true,
      scores: parseWithScores(top),
      rank: typeof rank === 'number' ? rank + 1 : null,
      limited: false,
    };
  }

  if (getScoreStorageMode() === 'none') {
    return { shared: false, scores: [], rank: null, limited: false };
  }

  if (!checkLocalRateLimit(ip)) {
    return { shared: true, scores: readLocalFile().slice(0, BOARD_SIZE), rank: null, limited: true };
  }
  const all = rankScores([...readLocalFile(), { name, score }], KEEP_ENTRIES);
  writeLocalFile(all);
  const index = all.findIndex((entry) => entry.name === name);
  return {
    shared: true,
    scores: all.slice(0, BOARD_SIZE),
    rank: index === -1 ? null : index + 1,
    limited: false,
  };
}
