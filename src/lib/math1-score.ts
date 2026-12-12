export interface Attempt {
  start: number;
  submitted: boolean;
  cursor: number;
  answers: Record<number, string>;
  marks: Record<number, number[]>;
  reviewed: number[];
}

export function begin(now = Date.now()): Attempt {
  return { start: now, submitted: false, cursor: 0, answers: {}, marks: {}, reviewed: [] };
}

export const secondsLeft = (start: number, now: number) =>
  Math.max(0, Math.ceil((start + 180 * 60000 - now) / 1000));

// 填空均为有理数。只解析数字或单个分数，避免将任意输入作为表达式执行。
export function numeric(raw: string) {
  const parts = raw.trim().replaceAll('−', '-').replaceAll('／', '/').split('/');
  if (parts.length > 2 || parts.some((s) => !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s.trim()))) return NaN;
  const [n, d = 1] = parts.map(Number);
  return d && Number.isFinite(n) && Number.isFinite(d) ? n / d : NaN;
}

export function points(attempt: Attempt, index: number, answer: number, steps: number[]) {
  const input = attempt.answers[index]?.trim();
  if (!input || !attempt.submitted) return 0;
  if (steps.length)
    return steps.reduce((sum, p, i) => sum + (attempt.marks[index]?.includes(i) ? p : 0), 0);
  return Math.abs(numeric(input) - answer) < 1e-8 ? 5 : 0;
}
