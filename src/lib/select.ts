import type { Unit } from '../data/site';
import type { BankQuestion } from './bank';

const ids = ['calculus', 'linear-algebra', 'probability', 'structures', 'architecture', 'os', 'networks'];

// 首轮各取不同课时，混合概念、计算和应用。后续轮次再遍历余下题目。
const diagnostic = [
  'cal-limits#0',
  'cal-derivative#2',
  'cal-int-techniques#4',
  'math-multiple#3',
  'la-transform#0',
  'la-systems#2',
  'la-eigen#3',
  'la-quadratic#0',
  'prob-bayes#2',
  'prob-rv#2',
  'math-joint#3',
  'math-moment#2',
  'ds-list#0',
  'ds-tree#3',
  'ds-graph#0',
  'co-number#1',
  'co-memory#3',
  'co-cpu#1',
  'os-process#0',
  'os-sync#1',
  'os-paging#3',
  'net-link#1',
  'net-ip#0',
  'net-tcp#3',
];

const serial = (q: BankQuestion) => Number(q.ref.split('#')[1]);
function take(pool: BankQuestion[], start: number, count: number) {
  return Array.from({ length: Math.min(count, pool.length) }, (_, i) => pool[(start + i) % pool.length]);
}

export function savedQuestions(bank: BankQuestion[], refs: unknown, size: number) {
  if (!Array.isArray(refs) || refs.length !== size || new Set(refs).size !== size) return;
  const lookup = new Map(bank.map((q) => [q.ref, q]));
  const questions = refs.map((ref) => lookup.get(ref));
  if (questions.every((q) => q !== undefined)) return questions;
}

export function selectQuestions(
  bank: BankQuestion[],
  units: Unit[],
  scope: string,
  round: number,
  legacy = false,
) {
  const courseOf = new Map(units.map((u) => [u.quiz, u.course]));
  const counts: Record<string, number[]> = {
    math: [4, 4, 4],
    cs: [0, 0, 0, 3, 3, 3, 3],
    paper: [0, 0, 0, 11, 11, 10, 8],
    mix: [3, 1, 1, 2, 1, 1, 1],
  };
  const sizes = Object.hasOwn(counts, scope) ? counts[scope] : ids.map((id) => (id === scope ? 10 : 0));
  return sizes.flatMap((n, i) => {
    if (!n) return [];
    const pool = bank.filter((q) => courseOf.get(q.set) === ids[i]);
    pool.sort((a, b) => serial(a) - serial(b));
    if (scope === 'paper') return take(pool, round === 74 ? n : 0, n);
    // 1.0 和 1.0.1 仅保存了选项下标，恢复时必须沿用旧题序。
    if (legacy) return take(pool, round * 7 + i * 3, n);
    if (scope === 'math' || scope === 'cs') {
      const rank = (q: BankQuestion) => {
        const index = diagnostic.indexOf(q.ref);
        return index < 0 ? diagnostic.length : index;
      };
      pool.sort((a, b) => rank(a) - rank(b));
    }
    return take(pool, (round - 1) * n, n);
  });
}

// 将各课程按其在本学科的题量占比穿插，避免同一天集中在一门课。
function interleave(pools: BankQuestion[][]) {
  return pools
    .flatMap((pool) =>
      pool.sort((a, b) => serial(a) - serial(b)).map((q, i) => ({ q, position: (i + 0.5) / pool.length })),
    )
    .sort((a, b) => a.position - b.position)
    .map(({ q }) => q);
}

export function dailyQuestions(bank: BankQuestion[], units: Unit[], day: number, legacy = false) {
  const courseOf = new Map(units.map((u) => [u.quiz, u.course]));
  if (legacy) {
    const math = bank.filter((q) => ids.slice(0, 3).includes(courseOf.get(q.set)!));
    const cs = bank.filter((q) => !math.includes(q));
    return [math, cs, math, cs, day % 2 ? cs : math].map((pool, i) => pool[(day * 5 + i * 13) % pool.length]);
  }
  const pools = ids.map((id) => bank.filter((q) => courseOf.get(q.set) === id));
  // 每两天各走五题，奇偶日分别多取一道 408 或数一。步长由已消耗的题数决定。
  const math = take(interleave(pools.slice(0, 3)), Math.ceil((day * 5) / 2), 3);
  const cs = take(interleave(pools.slice(3)), Math.floor((day * 5) / 2), 3);
  return [math[0], cs[0], math[1], cs[1], day % 2 ? cs[2] : math[2]];
}

export function summarize(items: BankQuestion[], choices: Record<number, number>) {
  const results = items.flatMap((item, index) =>
    choices[index] === undefined ? [] : [{ index, ref: item.ref, correct: choices[index] === item.answer }],
  );
  const correct = results.filter((r) => r.correct).length;
  const missed = results.filter((r) => !r.correct).map((r) => items[r.index]);
  return { results, correct, missed, skipped: items.length - results.length };
}

// 先给每个错题课时分一题，再轮流补足，排除本轮已经展示的原题。
export function followUp(bank: BankQuestion[], items: BankQuestion[], missed: BankQuestion[]) {
  const seen = new Set(items.map((q) => q.ref));
  const sets = [...new Set(missed.map((q) => q.set))];
  const pools = sets.map((set) => bank.filter((q) => q.set === set && !seen.has(q.ref)));
  const next: BankQuestion[] = [];
  while (next.length < 5 && pools.some((pool) => pool.length)) {
    for (const pool of pools) {
      const q = pool.shift();
      if (q) next.push(q);
      if (next.length === 5) break;
    }
  }
  return next;
}
