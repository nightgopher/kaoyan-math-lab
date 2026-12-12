import {
  subjectNames,
  subjects,
  shift,
  yearDay,
  weekday,
  intensive,
  phase,
  type Subject,
} from '../data/year';
import { todayISO } from './progress';
import { base, unitsOnPage } from './plan';
import { annual, saveYear, entry, checkYear, currentDate, dateURL, hours, weekOf } from './annual';

const date = currentDate(),
  today = todayISO();
const units = unitsOnPage();
const el = (id: string) => document.getElementById(id)!;
const form = el('year-form') as HTMLFormElement;
const field = (id: string) => form.elements.namedItem(id) as HTMLInputElement;
const rows = Array.from(document.querySelectorAll<HTMLElement>('#year-list .todo'));
const week = weekOf(date);
function draw() {
  const { settings: s, logs, finished } = annual();
  const tasks = yearDay(s, date, units);
  const log = logs[date];
  const total = tasks.reduce((n, t) => n + t.minutes, 0);
  const mode = intensive(s, date) ? '集中备考' : weekday(date) >= 5 ? '在职 · 周末' : '在职 · 工作日';
  el('year-mode').textContent = mode + ' / ' + phase(s, date);
  el('year-budget').textContent = (today === date ? '今天' : '计划') + ' ' + hours(total);
  el('y-date').textContent =
    (today === date ? '今日任务' : '学习任务') + ' · ' + Number(date.slice(5, 7)) + ' 月';
  el('y-today').hidden = today === date;
  el('y-notice').textContent =
    date < s.start
      ? '正式计划从 ' + s.start + ' 开始。今天可先预习和摸底。'
      : date > s.end
        ? '已过计划终点。可继续复习或在计划页调整日期。'
        : date.slice(0, 7) === '2027-07' && !s.intensive
          ? '7 月评估期，当前仍按在职时间安排。'
          : tasks.some((t) => t.subject === 'politics')
            ? ''
            : tasks.length === 2
              ? '今天集中练一门主科，政治留到周末。'
              : '今天两门主科都练，周日加入政治。';
  el('y-notice').hidden = !el('y-notice').textContent;
  const checked = log?.done ?? [];
  const count = tasks.filter((t) => checked.includes(t.subject)).length;
  el('y-done').textContent = '已完成 ' + count + ' / ' + tasks.length;
  el('y-week').replaceChildren(
    ...week.map((day, i) => {
      const link = document.createElement('a');
      link.href = dateURL(day);
      link.setAttribute('aria-label', day);
      const dayName = document.createElement('span');
      dayName.textContent = '一二三四五六日'[i];
      link.append(dayName, String(Number(day.slice(-2))));
      if (day === date) link.setAttribute('aria-current', 'date');
      if (yearDay(s, day, units).every((t) => logs[day]?.done.includes(t.subject)))
        link.classList.add('y-complete');
      return link;
    }),
  );
  const targets = tasks.map((task) => {
    const row = rows[subjects.indexOf(task.subject)];
    row.hidden = false;
    const label = subjectNames[task.subject] + ' · ' + task.title;
    row.querySelector('h3')!.textContent = label;
    row.querySelector('p')!.textContent = task.hint;
    row.querySelector('.duration span')!.textContent = task.minutes + ' 分钟';
    const input = row.querySelector('input')!;
    input.setAttribute('aria-label', '完成' + label);
    input.checked = checked.includes(task.subject);
    input.onchange = () => {
      checkYear(date, task.subject, input.checked);
      draw();
    };
    const link = row.querySelector('a')!;
    link.href = task.url.startsWith('#')
      ? task.url
      : base +
        task.url +
        (task.url.includes('?') ? '&' : '?') +
        'studyDate=' +
        date +
        '&subject=' +
        task.subject;
    el('year-list').append(row);
    return link.href;
  });
  rows.forEach((r, i) => (r.hidden = !tasks.some((t) => t.subject === subjects[i])));
  const first = tasks.findIndex((t) => !checked.includes(t.subject));
  const go = el('year-next') as HTMLAnchorElement;
  go.href = first < 0 ? dateURL(shift(date, 1)) : targets[first];
  go.querySelector('span')!.textContent =
    first < 0 ? '查看下一天' : count ? '继续学习' : date === today ? '开始今日学习' : '开始学习';
  const blocks = week.flatMap((day) => yearDay(s, day, units));
  const minutes = blocks.reduce((n, t) => n + t.minutes, 0);
  el('y-total').textContent = '共 ' + hours(minutes);
  el('y-bars').replaceChildren(
    ...subjects.map((subject) => {
      const n = blocks.filter((t) => t.subject === subject).reduce((m, t) => m + t.minutes, 0);
      const row = document.createElement('div');
      const bar = document.createElement('progress');
      bar.max = minutes;
      bar.value = n;
      bar.setAttribute('aria-label', subjectNames[subject]);
      row.append(subjectNames[subject], bar, hours(n));
      return row;
    }),
  );
  el('y-hours').textContent =
    '已登记 ' + hours(week.reduce((n, d) => n + (logs[d]?.minutes ?? 0), 0)) + '，实际时长在复盘中填写。';
  for (const [key, id, max] of [
    ['english', 'y-en', 200],
    ['politics', 'y-po', 30],
  ] as const) {
    const count = Array.from({ length: max }, (_, i) => finished[key + (i + 1)]).filter(Boolean).length;
    el(id).textContent = count + ' / ' + max;
  }
}
function fill() {
  const log = annual().logs[date];
  field('minutes').value = String(log?.minutes ?? '');
  field('note').value = log?.note ?? '';
  for (const key of subjects) field(key).value = String(log?.scores?.[key] ?? '');
  draw();
}
function save() {
  if (!form.checkValidity()) {
    el('y-saved').textContent = '请检查数字范围';
    return;
  }
  const value = (s: string) => (field(s).value === '' ? undefined : field(s).valueAsNumber);
  saveYear((plan) => {
    const log = entry(plan, date);
    log.minutes = value('minutes');
    log.note = field('note').value;
    log.scores = Object.fromEntries(subjects.map((key) => [key, value(key)])) as Partial<
      Record<Subject, number>
    >;
  }, true);
  el('y-saved').textContent = document.getElementById('storage-warning') ? '本页暂存' : '已保存';
  draw();
}
form.oninput = save;
form.onsubmit = (e) => {
  e.preventDefault();
  save();
};
el('y-prev').onclick = () => (location.href = dateURL(shift(date, -7)));
el('y-next').onclick = () => (location.href = dateURL(shift(date, 7)));
fill();
window.addEventListener('pageshow', (e) => {
  if (e.persisted) fill();
});
window.addEventListener('storage', () => {
  if (!form.contains(document.activeElement)) fill();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && today !== todayISO()) location.reload();
});
