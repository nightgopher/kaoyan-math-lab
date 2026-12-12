import type { Unit } from '../data/site';
import type { BankQuestion } from './bank';

export function selectQuestions(bank: BankQuestion[], units: Unit[], scope: string, round: number) {
  const ids = ['calculus', 'linear-algebra', 'probability', 'structures', 'architecture', 'os', 'networks'];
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
    // 同一课的题按题序分层，避免一份诊断只抽到一章。
    const serial = (q: BankQuestion) => Number(q.ref.split('#')[1]);
    pool.sort((a, b) => serial(a) - serial(b));
    const start = scope === 'paper' ? (round === 74 ? n : 0) : (round * 7 + i * 3) % pool.length;
    return Array.from({ length: Math.min(n, pool.length) }, (_, j) => pool[(j + start) % pool.length]);
  });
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
