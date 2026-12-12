import { annual, saveYear, hours, dateURL } from './annual';
import { todayISO } from './progress';
import { unitsOnPage } from './plan';
import { subjects, subjectNames, shift, yearDay, distance, phase } from '../data/year';

const units = unitsOnPage();
const el = (id: string) => document.getElementById(id)!;
const form = el('y-settings') as HTMLFormElement;
const jump = el('date-jump') as HTMLFormElement;
const date = jump.elements.namedItem('date') as HTMLInputElement;
const field = (s: string) => form.elements.namedItem(s) as HTMLInputElement;
function toggle() {
  field('switchDate').disabled = field('intensiveMinutes').disabled = !field('intensive').checked;
}
function draw() {
  const { settings: s, logs } = annual();
  const today = todayISO();
  date.value = today < s.start ? s.start : today;
  for (const [k, v] of Object.entries(s)) {
    if (typeof v === 'boolean') field(k).checked = v;
    else field(k).value = String(v);
  }
  toggle();
  el('annual-range').textContent =
    s.start + ' 至 ' + s.end + ' · ' + (s.intensive ? s.switchDate + ' 起集中备考' : '全程在职模式');
  el('week-hours').textContent = '每周 ' + hours(s.weekday * 5 + s.weekend * 2);
  const end = shift(s.start, 199);
  el('en-range').textContent =
    s.start +
    ' 至 ' +
    end +
    '。' +
    (end > s.end ? '英语长线超过计划终点，可以提前开始。' : '之后转入真题保持。');
  const start = shift(today, -27);
  el('y-check-range').textContent = start + ' 至 ' + today + '，只统计已经过的计划日和手动登记的数据。';
  const dates = Array.from({ length: 28 }, (_, i) => shift(start, i)).filter(
    (d) => d >= s.start && d <= s.end,
  );
  const stats = el('review-stats');
  const total = dates.reduce((n, d) => n + (logs[d]?.minutes ?? 0), 0);
  const tasks = dates.flatMap((d) => yearDay(s, d, units).map((t) => ({ ...t, date: d })));
  const done = tasks.filter((t) => logs[t.date]?.done.includes(t.subject)).length;
  const summary = document.createElement('strong');
  const recorded = dates.some((d) => logs[d]?.minutes != null);
  summary.textContent = tasks.length
    ? '已完成 ' +
      done +
      ' / ' +
      tasks.length +
      ' 项　·　' +
      (recorded ? '实学 ' + hours(total) : '尚未登记时长') +
      '　/　计划 ' +
      hours(tasks.reduce((n, t) => n + t.minutes, 0))
    : '计划尚无可统计的学习日';
  stats.replaceChildren(summary);
  for (const key of subjects) {
    const written = dates.filter((d) => logs[d]?.scores?.[key] != null).slice(-2);
    const line = document.createElement('div');
    line.textContent =
      subjectNames[key] +
      '　' +
      (written.length
        ? written.map((d) => d.slice(5) + ' ' + logs[d].scores![key] + ' 分').join('  →  ')
        : '暂无模考成绩');
    stats.append(line);
  }
  const months = el('year-months');
  months.replaceChildren();
  for (let d = s.start; d <= s.end;) {
    const a = document.createElement('a');
    a.href = dateURL(d);
    a.textContent = Number(d.slice(5, 7)) + ' 月 · ' + phase(s, d);
    if (d.slice(0, 7) === today.slice(0, 7)) a.setAttribute('aria-current', 'date');
    months.append(a);
    d = shift(d.slice(0, 7) + '-01', 32).slice(0, 7) + '-01';
  }
}
jump.onsubmit = (e) => {
  e.preventDefault();
  location.href = dateURL(date.value);
};
field('intensive').onchange = toggle;
form.onsubmit = (e) => {
  e.preventDefault();
  const values = annual().settings;
  const state = el('y-settings-status');
  values.start = field('start').value;
  values.end = field('end').value;
  values.switchDate = field('switchDate').value;
  values.intensive = field('intensive').checked;
  for (const k of ['weekday', 'weekend', 'intensiveMinutes'] as const) values[k] = Number(field(k).value);
  if (
    distance(values.start, values.end) < 1 ||
    (values.intensive && (values.switchDate < values.start || values.switchDate > values.end))
  ) {
    state.textContent = '请确认结束日期晚于开始日，切换日在计划范围内。';
    return;
  }
  saveYear((p) => (p.settings = values));
  draw();
  state.textContent = el('storage-warning') ? '仅本页有效' : '已保存，过往记录保留';
};
draw();
window.addEventListener('pageshow', (e) => {
  if (e.persisted) draw();
});
