import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanPilotName, isPlausibleScore, rankScores } from '../api/_lib/scoreRules.ts';

test('pilot names are trimmed, collapsed and length-checked', () => {
  assert.equal(cleanPilotName('  Nova   Prime '), 'Nova Prime');
  assert.equal(cleanPilotName('ফারদিন'), 'ফারদিন');
  assert.equal(cleanPilotName('a'), null);
  assert.equal(cleanPilotName('x'.repeat(17)), null);
  assert.equal(cleanPilotName('x'.repeat(16)), 'x'.repeat(16));
  assert.equal(cleanPilotName(42), null);
  assert.equal(cleanPilotName('   '), null);
});

test('pilot names lose control and invisible characters', () => {
  assert.equal(cleanPilotName('No\u0000va\u200B\n'), 'Nova');
  assert.equal(cleanPilotName('\u202Eevil'), 'evil');
});

test('scores must be whole, positive, multiples of 5 and reachable in the time played', () => {
  assert.equal(isPlausibleScore(80, 30_000), true);
  assert.equal(isPlausibleScore(0, 30_000), false);
  assert.equal(isPlausibleScore(83, 30_000), false);
  assert.equal(isPlausibleScore(12.5, 30_000), false);
  assert.equal(isPlausibleScore('80', 30_000), false);
  assert.equal(isPlausibleScore(999_995, 10_000), false);
  assert.equal(isPlausibleScore(2_000_000, 100_000_000), false);
  assert.equal(isPlausibleScore(80, Number.NaN), false);
  assert.equal(isPlausibleScore(80, -1), false);
});

test('ranking keeps the best run per pilot, highest first', () => {
  const ranked = rankScores([
    { name: 'A', score: 50 },
    { name: 'B', score: 200 },
    { name: 'A', score: 120 },
    { name: 'C', score: 10 },
  ]);
  assert.deepEqual(ranked, [
    { name: 'B', score: 200 },
    { name: 'A', score: 120 },
    { name: 'C', score: 10 },
  ]);
  assert.equal(rankScores(ranked, 2).length, 2);
});
