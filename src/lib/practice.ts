import {noteEditor} from './note-editor';
import { yearTask, checkYear, saveYearScore } from './annual';
import { written } from '../data/written';
import type { BankQuestion } from './bank';
import { selectQuestions, savedQuestions, summarize, followUp } from './select';
import { mountQuiz } from './quiz-engine';
import { planFor } from '../data/site';
import { attemptKey, readAttempt, listAttempts, mountSheet, type Attempt } from './attempt';
import { base, unitsOnPage, currentTask, completeTask, registerScore } from './plan';
import { loadProgress, recordQuizAttempt } from './progress';

const el = (id: string) => document.getElementById(id)!;
const params = new URLSearchParams(location.search);
const scope = params.get('scope') ?? '';
const units = unitsOnPage();
const bank: BankQuestion[] = JSON.parse(document.querySelector('[data-bank]')!.textContent!);
const paper = scope === 'paper';
const round = paper
  ? params.get('round') === '74'
    ? 74
    : 72
  : Math.max(1, Math.min(9999, parseInt(params.get('round') || '1', 10) || 1));
const fresh = selectQuestions(bank, units, scope, round);
let items = fresh;
const hand = paper ? written[round === 74 ? 1 : 0] : [];
const minutes = paper ? 180 : items.length === 12 ? 30 : 20;
function titleFor(mode: string, n: number) {
  switch (mode) {
    case 'math':
      return '数学一诊断';
    case 'cs':
      return '408 诊断';
    case 'mix':
      return '双科十题';
    case 'paper':
      return n === 72 ? '408 综合训练 A 卷' : '408 综合训练 B 卷';
    default: {
      const unit = units.find((u) => u.course === mode);
      return unit ? unit.short + '专项' : '';
    }
  }
}
const task = currentTask();
const yearly = yearTask();
const key = attemptKey(scope, round);
let state: Attempt;
let updateSheet: () => void;
let timer: number;
let memoryOnly = false;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    memoryOnly = true;
    el('brief').textContent = '本页无法保存答卷，请在关页前完成核分。';
  }
}
function counter() {
  el('answered').textContent = `已答 ${Object.keys(state.choices).length}/${items.length}`;
  updateSheet();
}
function tick() {
  const sec = Math.max(0, Math.ceil((state.until - Date.now()) / 1000));
  el('clock').textContent =
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  if (!sec && !state.finished) finish(true);
}
function render() {
  const restored =
    state.refs === undefined
      ? selectQuestions(bank, units, scope, round, true)
      : savedQuestions(bank, state.refs, fresh.length);
  el('incompatible').hidden = !!restored;
  if (!restored) {
    standby();
    return;
  }
  items = restored;
  state.refs ??= items.map((q) => q.ref);
  const root = el('questions');
  root.replaceChildren();
  const show = state.finished;
  el('intro').hidden = true;
  el('finish-task').hidden = !show || paper;
  el('follow-up').hidden = true;
  el('follow-note').textContent = '';
  updateSheet = mountSheet(items, state, paper);
  el('result').hidden = el('top-score').hidden = !show;
  el('clockbar').hidden = el('end').hidden = show;
  items.forEach((q, i) => {
    const row = document.createElement('article');
    row.id = 'question-' + i;
    row.tabIndex = -1;
    // 仅写入构建时渲染的本地题库，用户答案只用于选择标签。
    row.innerHTML = `<h3>${i + 1}. ${q.stem}</h3>`;
    q.options.forEach((html, j) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'q' + i;
      input.checked = state.choices[i] === j;
      input.disabled = show;
      input.onchange = () => {
        if (Date.now() >= state.until) {
          tick();
          return;
        }
        state.choices[i] = j;
        save();
        counter();
      };
      const option = document.createElement('span');
      option.innerHTML = `${'ABCD'[j]}. ${html}`;
      label.append(input, option);
      row.append(label);
    });
    if (show) {
      const right = state.choices[i] === q.answer;
      const msg = right ? '答对' : state.choices[i] === undefined ? '未作答' : '答错';
      const unit = units.find((u) => u.quiz === q.set)!;
      const solution = document.createElement('div');
      solution.className = 'solution';
      solution.innerHTML = `<b class="${right ? '' : 'missed'}">${msg} · 正确答案 ${'ABCD'[q.answer]}</b><p>${q.explain}</p><a href="${base}lesson/${unit.id}/">回看 · ${unit.title}</a>`;
      row.append(solution,noteEditor(q.ref));
    }
    root.append(row);
  });
  hand.forEach(([ref, question, ...steps], i) => {
    const row = document.createElement('article');
    row.id = 'question-' + (items.length + i);
    row.tabIndex = -1;
    const unit = units.find((u) => u.quiz === ref)!;
    const title = document.createElement('h3');
    title.textContent = `${i + 41}. ${question}（10 分）`;
    row.append(title);
    if (show) {
      const link = document.createElement('a');
      link.href = base + 'lesson/' + unit.id + '/';
      link.textContent = '回看 · ' + unit.title;
      row.append(link,noteEditor("written-"+round+"#"+i,question,"cs"));
      steps.forEach((step, j) => {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        const id = i + '-' + j;
        input.checked = state.marks.includes(id);
        input.onchange = () => {
          state.marks = state.marks.filter((m) => m !== id);
          if (input.checked) state.marks.push(id);
          save();
          grade();
        };
        label.append(input, '5 分 · ' + step);
        row.append(label);
      });
    }
    root.append(row);
  });
  counter();
  clearInterval(timer);
  if (show) grade();
  else {
    timer = window.setInterval(tick, 1000);
    tick();
  }
}
function grade() {
  const { correct, missed, skipped } = summarize(items, state.choices);
  const score = paper ? correct * 2 + state.marks.length * 5 : correct;

  el('grade').textContent = paper
    ? `自评 ${score} / 150 分 · 选择 ${correct * 2} · 手写 ${state.marks.length * 5}`
    : `答对 ${correct} / ${items.length} 题`;
  const summary = `选择题答错 ${missed.length} 道，未答 ${skipped} 道。`;
  el('comment').textContent =
    summary +
    (paper
      ? '按纸面答案核对第 41–47 题，每个步骤 5 分。'
      : missed.length
        ? '按下方链接回看错题课时，再用同一课时的其他题检验。'
        : '未答题不计入错题本。');
  el('jump').hidden = !paper;
  el('jump').onclick = () => el('question-' + items.length).scrollIntoView();
  const saveScore = el('save-score') as HTMLButtonElement;
  saveScore.hidden = !(paper && ((task && task.day === round && task.index === 1) || yearly?.subject==='cs'));
  saveScore.disabled = false;
  saveScore.textContent = `登记 ${score} 分并完成任务`;
  saveScore.onclick = () => {
    const date = yearly?.date ?? (task && `第 ${task.day} 天`);
    if (!date || !confirm(`请确认已核对手写题。要将 ${score} 分登记到 ${date} 并完成本次任务吗？`)) return;
    if (yearly?.subject==='cs') saveYearScore(yearly.date,'cs',score);
    else if (task) registerScore(task.day, task.index, score);
    saveScore.textContent = `已登记 ${score} 分`;
    saveScore.disabled = true;
    el('finish-task').hidden = false;
  };
  const areas = el('areas');
  areas.replaceChildren();
  const byCourse = new Map<string, { right: number; total: number }>();
  items.forEach((item, i) => {
    const course = units.find((u) => u.quiz === item.set)!.short;
    const tally = byCourse.get(course) ?? { right: 0, total: 0 };
    tally.total++;
    if (state.choices[i] === item.answer) tally.right++;
    byCourse.set(course, tally);
  });
  const distribution = document.createElement('p');
  distribution.textContent = Array.from(byCourse)
    .sort(([, a], [, b]) => a.right / a.total - b.right / b.total)
    .map(([name, n]) => `${name} ${n.right}/${n.total}`)
    .join('　');
  areas.append(distribution);
  if (skipped) {
    const skips = document.createElement('div');
    skips.append('未答题　');
    items.forEach((_, i) => {
      if (state.choices[i] !== undefined) return;
      const link = document.createElement('a');
      link.href = '#question-' + i;
      link.textContent = '第 ' + (i + 1) + ' 题';
      skips.append(link);
    });
    areas.append(skips);
  }
  const weak = new Set(missed.map((q) => q.set));
  const lessons = units
    .filter((u) => weak.has(u.quiz))
    .sort((a, b) => {
      const x = byCourse.get(a.short)!,
        y = byCourse.get(b.short)!;
      return x.right / x.total - y.right / y.total;
    });
  for (const u of lessons) {
    const link = document.createElement('a');
    link.href = base + 'lesson/' + u.id + '/';
    link.textContent = u.title.split('：')[0];
    areas.append(link);
  }
  if (!weak.size && !skipped && !paper)
    el('comment').textContent = '本轮全对。可以换一组题，或回到计划继续下一项。';
  // 套卷不抽同章新题，以免提前展示另一份试卷的内容。
  const next = paper ? [] : followUp(bank, items, missed);
  const more = el('more');
  more.hidden = !next.length;
  more.textContent = `薄弱课时再练 · ${next.length} 题`;
  more.onclick = () => {
    const section = el('follow-up');
    const root = section.querySelector<HTMLElement>('[data-quiz-root]')!;
    const id = `follow-${scope}-${round}`;
    mountQuiz(root, { id, title: '薄弱课时再练', questions: next }, (score, total, results) => {
      recordQuizAttempt(id, score, results);
      el('follow-note').textContent = `再练答对 ${score} / ${total} 题。原卷成绩保留，错题按复习日期重做。`;
    });
    more.hidden = true;
    section.hidden = false;
    section.scrollIntoView();
  };
}
function standby(expired = false) {
  clearInterval(timer);
  el('questions').replaceChildren();
  for (const id of ['result', 'clockbar', 'top-score', 'end', 'finish-task', 'follow-up'])
    el(id).hidden = true;
  el('intro').hidden = false;
  el('expired').hidden = !expired;
}
function finish(auto = false) {
  if (state.finished) return;
  const { results, skipped, correct } = summarize(items, state.choices);
  if (!results.length) {
    if (!auto) {
      alert('你还没有作答。请先完成至少一道选择题。');
      return;
    }
    standby(true);
    return;
  }
  if (!auto && (skipped || paper)) {
    const hint = skipped ? `还有 ${skipped} 道选择题未答，不得分，也不进入错题本。` : '';
    if (!confirm(hint + (paper ? '请确认已完成最后 7 道手写题。' : '') + '现在交卷吗？')) return;
  }
  // 同步其他标签页的交卷，避免重复统计错题。
  const saved = memoryOnly ? undefined : readAttempt(key);
  if (saved && (saved.finished || saved.until !== state.until)) {
    state = saved;
    render();
    return;
  }
  document.dispatchEvent(new Event('study:practice-finish'));
  state.finished = true;
  save();
  recordQuizAttempt('training-' + scope + '-' + round, correct, results.map(r=>({...r,choice:state.choices[r.index]})));
  if (!skipped && !paper) {
    if (yearly) checkYear(yearly.date, yearly.subject, true);
    else completeTask(task ?? state.task);
  }
  render();
  el('attempt').scrollIntoView();
}
function prepare() {
  el('picker').hidden = true;
  el('attempt').hidden = false;
  el('quiz-name').textContent = titleFor(scope, round);
  el('brief').textContent = paper
    ? '40 道选择题，每题 2 分。末尾 7 道手写题用纸笔完成，交卷后逐项核分。'
    : `${items.length} 道选择题 · 限时 ${minutes} 分钟，交卷后查看解析和薄弱课时。`;
  const block = task ? planFor(units, task.day, loadProgress().plan.hours)[task.index] : undefined;
  const budget = block?.minutes ?? minutes;
  const redo = Math.min(20, Math.round((budget - minutes) / 3));
  el('duration').textContent = paper
    ? '180 分钟 · 备好纸笔再开始'
    : `本次安排 · ${Math.max(minutes, budget)} 分钟`;
  el('allocation').textContent = paper
    ? '建议用 70 分钟做选择题，100 分钟完成手写题，最后 10 分钟查漏。'
    : budget > minutes
      ? `闭卷作答 ${minutes} 分钟，回看课时和订正 ${budget - minutes - redo} 分钟，再练 ${redo} 分钟。只有闭卷部分计时。`
      : '先独立完成整组题，再看错题解析。有纸笔的话，记下拿不准的题号。';
  const begin = (questions = fresh) => {
    document.dispatchEvent(new Event('study:practice-start'));
    const prior = readAttempt(key);
    if (
      prior &&
      !prior.finished &&
      prior.until > Date.now() &&
      (prior.refs === undefined || savedQuestions(bank, prior.refs, fresh.length))
    )
      state = prior;
    else {
      state = {
        refs: questions.map((q) => q.ref),
        until: Date.now() + minutes * 60000,
        choices: {},
        marks: [],
        finished: false,
        task,
      };
      save();
    }
    render();
    el('attempt').scrollIntoView();
  };
  el('begin').onclick = () => begin();
  el('hand').onclick = el('end').onclick = () => finish();
  el('retry').onclick = () => {
    if (confirm('重新计时会替换当前答卷，历史练习统计和错题仍保留。现在开始吗？')) begin(items);
  };
  const another = el('another') as HTMLAnchorElement;
  another.href = `?scope=${scope}&round=${paper ? (round === 74 ? 72 : 74) : (round % 9999) + 1}`;
  if (paper) another.textContent = '切换试卷';
  const restore = () => {
    const prev = readAttempt(key);
    if (!prev) {
      el('incompatible').hidden = true;
      standby();
      return;
    }
    state = prev;
    render();
  };
  restore();
  window.addEventListener('storage', (e) => {
    if (e.key === key && !memoryOnly) restore();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && !memoryOnly) restore();
  });
}
function showDrafts() {
  const target = el('drafts');
  target.replaceChildren();
  for (const d of listAttempts()) {
    const title = titleFor(d.scope, d.round);
    if (!title) continue;
    const anchor = document.createElement('a');
    const query = new URLSearchParams({ scope: d.scope, round: String(d.round) });
    if (d.state.task) {
      query.set('from', String(d.state.task.day));
      query.set('task', String(d.state.task.index));
    }
    anchor.href = '?' + query;
    const label = document.createElement('strong');
    label.textContent = title + (d.state.task ? ` · 第 ${d.state.task.day} 天` : '');
    const left = Math.ceil((d.state.until - Date.now()) / 60000);
    anchor.append(
      label,
      `已答 ${d.answered} 题　${left > 0 ? '剩余约 ' + left + ' 分钟 · 继续作答 →' : '已到时 · 查看成绩 →'}`,
    );
    target.append(anchor);
  }
  el('resume').hidden = !target.childElementCount;
}
if (items.length) prepare();
else {
  showDrafts();
  window.addEventListener('pageshow', showDrafts);
  window.addEventListener('storage', showDrafts);
  window.setInterval(showDrafts, 30000);
}
