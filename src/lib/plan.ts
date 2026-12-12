import { loadProgress, saveProgress, todayISO, touchDay, type ProgressData } from './progress';
import { dayAt, type Unit } from '../data/site';

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const unitsOnPage = (): Unit[] => JSON.parse(document.querySelector('#unit-index')!.textContent!);
export function persist(p: ProgressData) {
  if (!saveProgress(p)) {
    const warning = document.getElementById('storage-warning') ?? document.createElement('p');
    warning.id = 'storage-warning';
    warning.setAttribute('role', 'alert');
    warning.textContent = '浏览器无法保存进度，离开页面前请复制笔记。';
    document.body.prepend(warning);
  }
}
export function getPlan() {
  const p = loadProgress();
  if (!p.plan.start) {
    p.plan.start = todayISO();
    persist(p);
  }
  const actual = dayAt(p.plan.start, todayISO());
  const requested = Number(new URLSearchParams(location.search).get('day'));
  const day =
    Number.isInteger(requested) && requested > 0 && requested <= 90
      ? requested
      : Math.max(1, Math.min(90, actual));
  return { p, plan: p.plan, day, actual };
}
export function currentTask() {
  const q = new URLSearchParams(location.search);
  const day = Number(q.get('from')),
    index = Number(q.get('task'));
  if (
    q.has('task') &&
    Number.isInteger(day) &&
    day >= 1 &&
    day <= 90 &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < 4
  )
    return { day, index };
}
export function checkTask(day: number, index: number, done: boolean) {
  const p = loadProgress();
  const entry = (p.plan.entries[day] ??= { checked: [] });
  entry.checked = entry.checked.filter((v) => v !== index);
  if (done) {
    entry.checked.push(index);
    touchDay(p);
  }
  persist(p);
}
export function completeTask() {
  const task = currentTask();
  if (task) checkTask(task.day, task.index, true);
}
/** 只在学习者确认后登记套卷分数，读卷、改自评分时不覆盖日历。 */
export function registerScore(day: number, index: number, score: number) {
  const p = loadProgress();
  const entry = (p.plan.entries[day] ??= { checked: [] });
  entry.score = score;
  if (!entry.checked.includes(index)) entry.checked.push(index);
  touchDay(p);
  persist(p);
}
export function taskLink(url: string, day: number, index: number) {
  if (url.startsWith('#')) return url;
  return base + url + (url.includes('?') ? '&' : '?') + `from=${day}&task=${index}`;
}
