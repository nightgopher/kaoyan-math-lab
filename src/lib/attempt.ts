import type { BankQuestion } from './bank';

const prefix = 'yanyuan-attempt-v1-';
export const attemptKey = (scope: string, round: number) => prefix + scope + '-' + round;

export interface Attempt {
  refs?: string[];
  until: number;
  choices: Record<number, number>;
  marks: string[];
  finished: boolean;
  task?: { day: number; index: number };
}

export function readAttempt(key: string): Attempt | undefined {
  try {
    const a = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      !Number.isFinite(a?.until) ||
      !a.choices ||
      !Array.isArray(a.marks) ||
      typeof a.finished !== 'boolean'
    )
      return;
    return a;
  } catch {
    return;
  }
}

export function listAttempts() {
  const attempts = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const match = /^([a-z-]+)-([1-9]\d{0,3})$/.exec(key.slice(prefix.length));
      if (!match) continue;
      const state = readAttempt(key);
      if (!state || state.finished) continue;
      const answered = Object.keys(state.choices).length;
      if (!answered && state.until <= Date.now()) continue;
      attempts.push({ scope: match[1], round: Number(match[2]), state, answered });
    }
  } catch {
    /* 存储受限时仍可使用本页训练。 */
  }
  return attempts.sort((a, b) => b.state.until - a.state.until);
}

export function mountSheet(items: BankQuestion[], state: Attempt, paper: boolean) {
  const el = (id: string) => document.getElementById(id)!;
  const sheet = el('card');
  const toggle = el('card-toggle');
  function open(visible: boolean) {
    sheet.hidden = !visible;
    toggle.setAttribute('aria-expanded', String(visible));
    toggle.textContent = visible ? '收起' : '答题卡';
  }
  open(false);
  toggle.onclick = () => open(sheet.hidden);
  const jump = (n: number) => {
    open(false);
    const question = el('question-' + n);
    question.focus({ preventScroll: true });
    question.scrollIntoView({ block: 'start' });
  };
  const buttons = items.map((_, i) => {
    const b = document.createElement('button');
    b.className = 'button';
    b.onclick = () => jump(i);
    return b;
  });
  el('numbers').replaceChildren(...buttons);
  el('written').hidden = !paper;
  el('written').onclick = () => jump(items.length);
  return () => {
    const missing = items.findIndex((_, i) => state.choices[i] === undefined);
    el('skip').hidden = missing < 0;
    el('skip').onclick = () => jump(missing);
    buttons.forEach((b, i) => {
      const done = state.choices[i] !== undefined;
      b.textContent = String(i + 1) + (done ? ' ✓' : '');
      b.classList.toggle('done', done);
      b.setAttribute('aria-label', `第 ${i + 1} 题，${done ? '已答' : '未答'}`);
    });
  };
}
