// All keys are scoped to learning data. Never sync arbitrary localStorage or device credentials.
export const progressKey = 'kaoyan-math-progress-v1';
export const mathKey = 'math1-practice-v1';
export const isPaper = (k: string) => /^yanyuan-attempt-v1-[a-z-]+-[1-9]\d{0,3}$/.test(k);
export type RecordMap = Record<string, unknown>;
export type Snapshot = Record<string, RecordMap>;
export const object = (x: unknown): x is RecordMap => !!x && typeof x === 'object' && !Array.isArray(x);
export const same = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => same(v, b[i]));
  if (!object(a) || !object(b)) return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(([k, v]) => Object.hasOwn(b, k) && same(v, b[k]))
  );
};
function safe(value: unknown, depth = 0): boolean {
  if (depth > 32) return false;
  if (Array.isArray(value)) return value.every((v) => safe(v, depth + 1));
  if (!object(value)) return true;
  return Object.entries(value).every(
    ([k, v]) => !['__proto__', 'prototype', 'constructor'].includes(k) && safe(v, depth + 1),
  );
}
export function validate(data: unknown): asserts data is Snapshot {
  if (!object(data) || !safe(data)) throw Error('记录格式有误，已停止同步。');
  for (const [key, x] of Object.entries(data)) {
    if (object(x)) {
      if (
        key === progressKey &&
        x.version === 1 &&
        object(x.plan) &&
        object(x.wrong) &&
        Array.isArray(x.days)
      )
        continue;
      if (key === mathKey && object(x.exams) && object(x.practice)) continue;
      if (isPaper(key) && object(x.choices) && Array.isArray(x.marks) && x.finished === true) continue;
    }
    throw Error('学习记录版本不兼容，已保留当前数据。');
  }
}
export interface Conflict {
  path: string;
  local: unknown;
  remote: unknown;
}
export function merge(
  base: Snapshot,
  local: Snapshot,
  remote: Snapshot,
  choices: Record<string, 'local' | 'remote'> = {},
) {
  const conflicts: Conflict[] = [];
  function visit(b: unknown, l: unknown, r: unknown, path: string[]): unknown {
    if (same(l, r) || same(b, r)) return l;
    if (same(l, b)) return r;
    const k = path.at(-1)!;
    // Keep submitted papers and individual math exam attempts internally consistent.
    const atomic = isPaper(k) || path.at(-2) === 'exams';
    if (!atomic && object(l) && object(r) && (b === undefined || object(b))) {
      const old = object(b) ? b : {};
      const target: RecordMap = {};
      for (const name of new Set([...Object.keys(l), ...Object.keys(r)])) {
        const found = visit(old[name], l[name], r[name], [...path, name]);
        if (found !== undefined) target[name] = found;
      }
      return target;
    }
    if (Array.isArray(l) && Array.isArray(r) && ['days', 'done', 'checked'].includes(k)) {
      const before = Array.isArray(b) ? b : [];
      return [...new Set([...l, ...r])]
        .filter((x) => !before.includes(x) || (l.includes(x) && r.includes(x)))
        .sort();
    }
    if (typeof l === 'number' && typeof r === 'number') {
      if (['best', 'xp', 'attempts', 'count', 'updated', 'mistakes', 'last', 'due'].includes(k) || path.at(-2) === 'completed')
        return Math.max(l, r);
    }
    // An unconfigured classic plan is not a decision to clear an existing start date.
    if (path.at(-2) === 'plan' && k === 'start' && !b && (!l || !r)) return l || r;
    const name = path.join(' / ');
    if (!choices[name]) conflicts.push({ path: name, local: l, remote: r });
    return choices[name] === 'remote' ? r : l;
  }
  const result = visit(base, local, remote, []) as Snapshot;
  validate(result);
  return { result, conflicts };
}
