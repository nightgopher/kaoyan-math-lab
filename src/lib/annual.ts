import { defaults, shift, isDate, subjects, type Annual, type Log, type Subject } from '../data/year';
import { loadProgress, touchDay, todayISO, type ProgressData } from './progress';
import { persist, base } from './plan';

type Progress = ProgressData & { annual?: Annual };
function fromProgress(p: Progress): Annual {
  const old = p.annual;
  return {
    settings: { ...defaults, ...old?.settings },
    logs: old?.logs ?? {},
    writing: old?.writing ?? {},
    finished: old?.finished ?? {},
  };
}
export const annual = () => fromProgress(loadProgress());
export function saveYear(change: (plan: Annual) => void, touch = false) {
  const p: Progress = loadProgress();
  p.annual = fromProgress(p);
  change(p.annual);
  if (touch) touchDay(p);
  persist(p);
}
export function entry(plan: Annual, date: string): Log {
  return (plan.logs[date] ??= { done: [] });
}
export function checkYear(date: string, subject: Subject, done: boolean) {
  saveYear((plan) => {
    const log = entry(plan, date);
    log.done = log.done.filter((s) => s !== subject);
    if (done) log.done.push(subject);
  }, done);
}
export function saveYearScore(date: string, subject: 'math' | 'cs', score: number) {
  saveYear((plan) => {
    const log = entry(plan, date);
    (log.scores ??= {})[subject] = score;
    if (!log.done.includes(subject)) log.done.push(subject);
  }, true);
}
export function dateURL(date: string) {
  return base + '?date=' + date;
}
export function yearTask() {
  const p = new URLSearchParams(location.search);
  const date = p.get('studyDate') ?? '';
  const subject = p.get('subject') as Subject;
  if (isDate(date) && subjects.includes(subject)) return { date, subject };
}
export function yearReturn() {
  const task = yearTask();
  if (!task) return;
  const anchor = document.querySelector<HTMLAnchorElement>('#return')!;
  anchor.href = dateURL(task.date);
  anchor.textContent = '← ' + task.date.slice(5) + ' · 返回四科任务';
  document.getElementById('return-line')!.hidden = false;
  const btn = document.querySelector<HTMLButtonElement>('#finish-task')!;
  if (task.subject === 'english' || task.subject === 'politics') {
    btn.hidden = true;
    return;
  }
  if (document.getElementById('m-exam')) return;
  btn.textContent = '完成并返回';
  btn.onclick = () => {
    checkYear(task.date, task.subject, true);
    location.href = anchor.href;
  };
}
export function unitDay(kind: 'english' | 'politics', limit: number) {
  const n = Number(new URLSearchParams(location.search).get('n'));
  if (Number.isSafeInteger(n) && n >= 1 && n <= limit) return n;
  const { finished } = annual();
  for (let j = 1; j <= limit; j++) if (!finished[kind + j]) return j;
  return 1;
}
export function hours(minutes: number) {
  return (
    (minutes >= 60 ? Math.floor(minutes / 60) + ' 小时' : '') +
    (minutes % 60 || !minutes ? (minutes >= 60 ? ' ' : '') + (minutes % 60) + ' 分钟' : '')
  );
}
export function weekOf(day: string) {
  const monday = shift(day, -((new Date(day).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => shift(monday, i));
}
export function currentDate() {
  const value = new URLSearchParams(location.search).get('date') ?? '';
  return isDate(value) && value >= '2026-01-01' && value <= '2028-12-31' ? value : todayISO();
}
