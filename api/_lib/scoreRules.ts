// Rules for Sand Run arcade scores. Shared by the API and the browser, so keep it free of Node imports.

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 16;
export const MAX_SCORE = 1_000_000;
export const BOARD_SIZE = 5;

export interface ScoreEntry {
  name: string;
  score: number;
}

/**
 * Returns a display-safe pilot name, or null when it is unusable.
 * Control and invisible characters are dropped and whitespace is collapsed.
 */
export function cleanPilotName(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 200) return null;
  const cleaned = raw
    .normalize('NFKC')
    .replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Cn}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  const length = Array.from(cleaned).length;
  if (length < NAME_MIN_LENGTH || length > NAME_MAX_LENGTH) return null;
  return cleaned;
}

/**
 * Sanity check for a submitted score. Every kill is worth a multiple of 5 and the
 * game cannot hand out more than about 200 points a second, so anything outside
 * that is not a real run. This stops casual tampering, not a determined cheat.
 */
export function isPlausibleScore(score: unknown, durationMs: unknown): score is number {
  if (typeof score !== 'number' || !Number.isInteger(score)) return false;
  if (score <= 0 || score > MAX_SCORE || score % 5 !== 0) return false;
  if (typeof durationMs !== 'number' || !Number.isFinite(durationMs)) return false;
  if (durationMs < 0 || durationMs > 6 * 60 * 60 * 1000) return false;
  return score <= 150 + (durationMs / 1000) * 220;
}

/** Highest score first; keeps each pilot's best run only. */
export function rankScores(entries: ScoreEntry[], limit = BOARD_SIZE): ScoreEntry[] {
  const best = new Map<string, number>();
  for (const entry of entries) {
    if (!entry || typeof entry.name !== 'string' || !Number.isFinite(entry.score)) continue;
    const current = best.get(entry.name);
    if (current === undefined || entry.score > current) best.set(entry.name, entry.score);
  }
  return Array.from(best, ([name, score]) => ({ name, score }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}
