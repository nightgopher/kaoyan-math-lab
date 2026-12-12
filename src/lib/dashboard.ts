import { dateAt, dayAt, planFor, phaseFor, taskCount } from '../data/site';
import { computeStreak, loadProgress, todayISO, dueReviews, touchDay } from './progress';
import { base, checkTask, getPlan, persist, taskLink, unitsOnPage } from './plan';

const el = (id: string) => document.getElementById(id)!;
const { plan, day, actual } = getPlan();
const date = dateAt(plan.start, day);
const isToday = actual === day;
const units = unitsOnPage();
const tasks = planFor(units, day, plan.hours);
const dateText = new Date(date + 'T12:00:00').toLocaleDateString('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'long',
});
el('phase').textContent = `第 ${day} 天　/　${phaseFor(day).name}`;
el('day-title').textContent = isToday ? '今日任务' : `第 ${day} 天`;
el('back-today').hidden = isToday || actual < 1 || actual > 90;
el('day-date').textContent = `${dateText} · ${plan.hours} 小时`;
const list = Array.from(document.querySelectorAll<HTMLElement>('#tasks .todo'));
const start = el('start-next') as HTMLAnchorElement;
let month = date.slice(0, 7) + '-01';
const note = el('note') as HTMLTextAreaElement;
const score = el('score') as HTMLInputElement;
const paperDay = day >= 71 && day <= 84;
el('mark').hidden = !paperDay;
if (paperDay) el('mark').firstChild!.textContent = `${day % 2 ? '数学一' : '408'}套卷得分（满分 150） `;

function calendar() {
  const { entries, start } = loadProgress().plan;
  el('month').textContent = month.slice(0, 4) + ' 年 ' + Number(month.slice(5, 7)) + ' 月';
  const days = el('dates');
  days.replaceChildren();
  const offset = (new Date(month).getUTCDay() + 6) % 7;
  for (let i = 0; i < offset; i++) days.append(document.createElement('span'));
  for (let i = 1; i <= 31; i++) {
    const d = dateAt(month, i);
    if (d.slice(0, 7) !== month.slice(0, 7)) break;
    const n = dayAt(start, d);
    const btn = document.createElement('button');
    const { count, total, done } = taskCount(n, plan.hours, entries[n]?.checked);
    btn.disabled = n < 1 || n > 90;
    btn.textContent = String(i);
    btn.classList.toggle('logged', done);
    if (n === day) btn.setAttribute('aria-pressed', 'true');
    if (d === todayISO()) btn.setAttribute('aria-current', 'date');
    btn.title = btn.disabled ? '计划外' : `第 ${n} 天，已完成 ${count}/${total} 项`;
    btn.setAttribute('aria-label', d + ' ' + btn.title);
    btn.onclick = () => (location.href = base + '?day=' + n);
    days.append(btn);
  }
  (el('prev') as HTMLButtonElement).disabled = month <= start.slice(0, 7) + '-01';
  (el('next') as HTMLButtonElement).disabled = month >= dateAt(start, 90).slice(0, 7) + '-01';
}
function turn(delta: number) {
  const dt = new Date(month);
  dt.setUTCMonth(dt.getUTCMonth() + delta);
  month = dt.toISOString().slice(0, 10);
  calendar();
}
el('prev').onclick = () => turn(-1);
el('next').onclick = () => turn(1);
function paint() {
  const p = loadProgress();
  const entries = p.plan.entries;
  const checked = entries[day]?.checked ?? [];
  list.forEach((row, i) => {
    const item = tasks[i];
    const input = row.querySelector('input')!;
    input.checked = checked.includes(i);
    input.setAttribute('aria-label', '完成' + item.title);
    input.onchange = () => {
      checkTask(day, i, input.checked);
      paint();
    };
    row.querySelector('h3')!.textContent = item.title;
    row.querySelector('p')!.textContent = item.hint;
    row.querySelector('.duration span')!.textContent = item.minutes ? item.minutes + ' 分钟' : '选做';
    row.querySelector('a')!.href = taskLink(item.url, day, i);
  });
  const { count, total } = taskCount(day, plan.hours, checked);
  el('done-count').textContent = `已完成 ${count} / ${total}`;
  const bar = el('done-bar') as HTMLProgressElement;
  bar.max = total;
  bar.value = count;
  const next = tasks.findIndex((task, i) => task.minutes > 0 && !checked.includes(i));
  start.href =
    next >= 0
      ? list[next].querySelector('a')!.href
      : day === 90
        ? base + 'plan/'
        : base + '?day=' + (day + 1);
  start.querySelector('span')!.textContent =
    next < 0
      ? day === 90
        ? '回顾计划'
        : '查看下一天'
      : checked.length
        ? '继续学习'
        : isToday
          ? '开始今日学习'
          : '开始学习';
  el('streak').textContent = String(computeStreak(p.days));
  el('finished').textContent = String(
    Object.entries(entries).filter(([d, e]) => taskCount(Number(d), plan.hours, e.checked).done).length,
  );
  el('due').textContent = `${Object.keys(p.wrong).length} 道在册 · ${dueReviews(p).length} 道到期`;
  const gaps = el('gaps');
  const refs = Object.keys(p.wrong);
  const priorities = units
    .map((unit) => ({ unit, count: refs.filter((ref) => ref.startsWith(unit.quiz + '#')).length }))
    .filter((x) => x.count)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  gaps.parentElement!.hidden = !priorities.length;
  gaps.replaceChildren();
  priorities.forEach(({ unit, count }) => {
    const link = document.createElement('a');
    link.href = base + 'lesson/' + unit.id + '/';
    link.textContent = unit.short + ' · ' + unit.title.split('：')[0];
    const n = document.createElement('span');
    n.textContent = count + ' 道错题';
    link.append(n);
    gaps.append(link);
  });
  calendar();
}
function fill() {
  const entry = loadProgress().plan.entries[day];
  note.value = entry?.note ?? '';
  score.value = String(entry?.score ?? '');
  paint();
}
fill();
function saveNote() {
  const p = loadProgress();
  const entry = (p.plan.entries[day] ??= { checked: [] });
  entry.note = note.value;
  if (score.validity.valid) entry.score = score.value === '' ? undefined : score.valueAsNumber;
  if (entry.note.trim() || entry.score !== undefined) touchDay(p);
  persist(p);
  el('saved').textContent = el('storage-warning') ? '本页暂存' : '草稿已保存';
}
note.oninput = score.oninput = saveNote;
el('reflection').onsubmit = (event) => {
  event.preventDefault();
  saveNote();
  checkTask(day, 3, true);
  el('saved').textContent = '已完成第 ' + day + ' 天复盘';
  paint();
};
start.addEventListener('click', () => {
  if (start.hash === '#journal') note.focus();
});
function refresh() {
  const latest = getPlan();
  if (latest.plan.start !== plan.start || latest.plan.hours !== plan.hours || latest.actual !== actual)
    location.reload();
  else fill();
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refresh();
});
window.addEventListener('storage', () => {
  if (!el('journal').contains(document.activeElement)) refresh();
});

if (day >= 75 && day <= 84) {
  el('offline-paper').hidden = false;
  const key = 'yanyuan-paper-until-' + day;
  let until = 0;
  try {
    until = Number(localStorage.getItem(key));
  } catch {}
  function updateClock() {
    const sec = Math.max(0, Math.ceil((until - Date.now()) / 1000));
    el('time-left').textContent = until
      ? sec
        ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
        : '时间到'
      : '180:00';
    el('begin-paper').hidden = !!until;
    el('end-paper').hidden = !until;
  }
  el('begin-paper').onclick = () => {
    until = Date.now() + 180 * 60000;
    try {
      localStorage.setItem(key, String(until));
    } catch {}
    updateClock();
  };
  el('end-paper').onclick = () => {
    if (until > Date.now() && !confirm('还没到交卷时间，确定结束计时吗？')) return;
    until = 0;
    try {
      localStorage.removeItem(key);
    } catch {}
    checkTask(day, day % 2 ? 0 : 1, true);
    paint();
    updateClock();
    score.focus();
  };
  updateClock();
  window.setInterval(updateClock, 1000);
}
