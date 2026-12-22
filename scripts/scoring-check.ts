/**
 * Scoring self-check. Run: `npm run check:scoring`
 * 1. Exhaustively enumerates every possible answer combination.
 * 2. Asserts determinism (same answers → same season, twice).
 * 3. Asserts every one of the 12 seasons is reachable.
 * 4. Prints a known example answer set per season (handy for manual QA).
 */
import { QUESTIONS, type Answers } from '../src/domain/quiz/questions.ts';
import { scoreQuiz } from '../src/domain/quiz/scoring.ts';
import { SEASON_IDS, type SeasonId } from '../src/domain/season/seasonId.ts';

const counts = new Map<SeasonId, number>();
const examples = new Map<SeasonId, Answers>();
let total = 0;
let failures = 0;

function walk(i: number, acc: Answers): void {
  if (i === QUESTIONS.length) {
    total++;
    const a = scoreQuiz(acc);
    const b = scoreQuiz({ ...acc });
    if (a.seasonId !== b.seasonId) {
      failures++;
      if (failures < 5) console.error('Non-deterministic result for', acc);
    }
    counts.set(a.seasonId, (counts.get(a.seasonId) ?? 0) + 1);
    if (!examples.has(a.seasonId)) examples.set(a.seasonId, { ...acc });
    return;
  }
  const q = QUESTIONS[i]!;
  for (const o of q.options) {
    acc[q.id] = o.id;
    walk(i + 1, acc);
  }
  delete acc[q.id];
}

walk(0, {});

console.log(`Questions: ${QUESTIONS.length}. Combinations evaluated: ${total}`);
const missing: SeasonId[] = [];
for (const id of SEASON_IDS) {
  const n = counts.get(id) ?? 0;
  const pct = ((n / total) * 100).toFixed(1);
  console.log(`  ${id.padEnd(14)} ${String(n).padStart(7)}  (${pct}%)`);
  if (n === 0) missing.push(id);
}
for (const id of SEASON_IDS) {
  const ex = examples.get(id);
  if (ex) console.log(`  example ${id}: ${JSON.stringify(ex)}`);
}

// Empty answers must also be deterministic and not throw.
const empty1 = scoreQuiz({}).seasonId;
const empty2 = scoreQuiz({}).seasonId;
if (empty1 !== empty2) failures++;

if (QUESTIONS.length < 8 || QUESTIONS.length > 10) {
  console.error(`FAIL: quiz must have 8-10 questions, has ${QUESTIONS.length}`);
  process.exit(1);
}
if (failures > 0) {
  console.error(`FAIL: ${failures} non-deterministic results`);
  process.exit(1);
}
if (missing.length > 0) {
  console.error(`FAIL: unreachable seasons: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('PASS: deterministic, all 12 seasons reachable');
