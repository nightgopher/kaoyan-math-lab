import {noteEditor} from './note-editor';
import { publicLink } from '../data/public-study';
import { base, completeTask, currentTask, unitsOnPage, persist } from '../lib/plan';
import type { BankQuestion } from '../lib/bank';
import { readDraft, saveDraft, type QuizDraft } from './quiz-session';
import { mountQuiz } from '../lib/quiz-engine';
import { loadProgress, studyNote, recordReviewResults, todayISO, type WrongItem } from '../lib/progress';

const bank = JSON.parse(
  document.querySelector<HTMLScriptElement>('[data-bank]')!.textContent || '{"questions":[]}',
).questions as BankQuestion[];
const status = document.querySelector<HTMLElement>('[data-review-status]')!;
const quizSection = document.querySelector<HTMLElement>('[data-review-quiz]')!;
const title = document.querySelector<HTMLElement>('[data-review-title]')!;
const note = document.querySelector<HTMLElement>('[data-review-note]')!;
let started = false;
const draftKey = 'yanyuan-review-v1';
const date = todayISO();

const units = unitsOnPage();
const filters = document.getElementById('filters')!;
const subject = document.querySelector<HTMLSelectElement>('#subject')!;
const cause = document.querySelector<HTMLSelectElement>('#cause')!;
const frequent = document.querySelector<HTMLInputElement>('#frequent')!;
const reasons = ['概念混淆', '条件遗漏', '方法不熟', '计算失误', '时间不够'];
for (const reason of reasons) cause.add(new Option(reason, reason));
const requestedSubject=new URLSearchParams(location.search).get('subject');
if(requestedSubject==='english'||requestedSubject==='politics') subject.value=requestedSubject;
filters.addEventListener('change', render);
const byRef = new Map(bank.map((q) => [q.ref, q]));
const unitFor = (q: BankQuestion) => units.find((u) => u.quiz === q.set);

function annotation(ref: string, item: WrongItem) {
  const form = document.createElement('div');
  form.className = 'annotation fields';
  const reason = document.createElement('select');
  reason.add(new Option('未归类', ''));
  for (const name of reasons) reason.add(new Option(name, name));
  reason.value = item.reason ?? '';
  const memo = document.createElement('textarea');
  memo.rows = 2;
  memo.maxLength = 500;
  memo.placeholder = '例如，先核对页大小的单位，再拆地址。';
  memo.value = item.memo ?? '';
  const reasonLabel = document.createElement('label');
  reasonLabel.append('失分原因', reason);
  const noteLabel = document.createElement('label');
  noteLabel.append('下次怎么检查', memo);
  const saved = document.createElement('span');
  saved.className = 'subtle';
  saved.setAttribute('role', 'status');
  saved.textContent = '自动保存在本机，毕业后保留。';
  form.append(reasonLabel, noteLabel, saved);
  function save() {
    const progress = loadProgress();
    const entry = progress.wrong[ref];
    if (!entry) {
      saved.textContent = '这道题已移出错题本。';
      return;
    }
    entry.memo = memo.value;
    entry.reason = reason.value;
    studyNote(progress,ref);
    persist(progress);
    saved.textContent = document.getElementById('storage-warning')
      ? '本次修改只在当前页面保留。'
      : '已保存，毕业后保留。';
  }
  reason.onchange = save;
  memo.oninput = save;
  return form;
}

function render() {
  const p = loadProgress();
  const all = Object.entries(p.wrong).sort((a, b) => a[1].due - b[1].due);
  const entries = all.filter(([ref, item]) => {
    const q = byRef.get(ref);
    if (!q) return false;
    const unit = unitFor(q);
    const group = publicLink(q.set,ref)?.subject ?? (unit?.math === false ? 'cs' : 'math');
    const course = unit?.course ?? (group==='math'?'calculus':group);
    return (
      (!subject.value || subject.value === group || subject.value === course) &&
      (!cause.value || cause.value === (item.reason || 'none')) &&
      (!frequent.checked || item.count >= 2)
    );
  });
  filters.hidden = !all.length;
  const list = document.getElementById('wrong-list')!;
  list.replaceChildren();
  for (const [ref, item] of entries) {
    const q = byRef.get(ref)!;
    const unit = unitFor(q);
    const extra=publicLink(q.set,ref);
    const link = extra?.link ?? (unit ? 'lesson/' + unit.id + '/' : 'sprint/');
    const details = document.createElement('details');
    details.className = 'block-solution';
    const summary = document.createElement('summary');
    summary.textContent = `${unit?.title ?? q.setTitle} · 第 ${Number(ref.split('#')[1]) + 1} 题`;
    details.append(summary);
    // 只展开正在订正的题目，避免初次打开错题本时为所有题创建公式与输入框。
    details.addEventListener('toggle', () => {
      if (!details.open || details.childElementCount > 1) return;
      const body = document.createElement('div');
      body.innerHTML = `<p>${q.stem}</p>${q.options.map((opt, i) => `<div>${'ABCD'[i]}. ${opt}</div>`).join('')}
        <p><strong>正确答案　${'ABCD'[q.answer]}</strong></p>
        <p>${q.explain}</p><a href="${base}${link}">回到课程</a>`;
      if (import.meta.env.PUBLIC_YANYUAN_ANDROID === '1') {
        const camera = document.createElement('a');
        const query = new URLSearchParams({
          course: extra?.subject ?? unit?.course ?? 'calculus', name: summary.textContent ?? '', lesson: unit?.id ?? '',
        });
        camera.href = base + 'capture/?' + query;
        camera.textContent = '拍下解题过程';
        camera.className = 'button';
        camera.style.marginInlineStart = '16px';
        body.append(camera);
      }
      details.append(body, annotation(ref, item), noteEditor(ref));
    });
    const meta = document.createElement('p');
    meta.className = 'subtle';
    const retry = document.createElement('button');
    retry.className = 'button';
    retry.textContent = '重做此题';
    retry.onclick = () => start([ref]);
    const row = document.createElement('div');
    const update = () => {
      const reason = details.querySelector('select')?.value ?? item.reason;
      meta.textContent = `${reason || '未归类'}　·　累计错 ${item.count} 次　·　连续答对 ${item.streak} 次　·　${item.due <= Date.now() ? '已到期' : '下次 ' + new Date(item.due).toLocaleString('zh-CN')}`;
    };
    details.addEventListener('change', update);
    update();
    row.append(details, meta, retry);
    list.append(row);
  }
  const now = Date.now();
  const due = entries.filter(([, it]) => it.due <= now);
  const nextDue = entries.length
    ? new Date(Math.min(...entries.map(([, it]) => it.due))).toLocaleString('zh-CN')
    : null;
  status.replaceChildren();
  const line = document.createElement('p');
  line.className = 'review-line';
  if (!entries.length && all.length) {
    line.textContent = all.some(([ref]) => byRef.has(ref))
      ? '没有符合当前筛选条件的错题。'
      : '当前题库未找到相应题目，原有记录已保留。';
    const clear = document.createElement('button');
    clear.className = 'button';
    clear.textContent = '清除筛选';
    clear.onclick = () => {
      subject.value = cause.value = '';
      frequent.checked = false;
      render();
    };
    status.append(line, clear);
    return;
  }
  if (!entries.length) {
    line.textContent = '错题本是空的。去做任意课时的随堂练习，答错的题会自动进错题本。';
    const link = document.createElement('a');
    link.className = 'button primary';
    link.href = base + 'daily/' + location.search;
    link.textContent = '去做每日五题';
    status.append(line, link);
    return;
  }
  line.textContent = due.length
    ? `当前 ${entries.length} 道中有 ${due.length} 道到期。`
    : `当前 ${entries.length} 道均未到期。最近一次复习在 ${nextDue}，也可以提前练。`;
  status.append(line);
  const actions = document.createElement('div');
  actions.className = 'hero-actions';
  const draft = readDraft(draftKey, bank);
  const matching = new Set(entries.map(([ref]) => ref));
  if (draft && draft.index < draft.questions.length && draft.questions.every((q) => matching.has(q.ref))) {
    const resume = document.createElement('button');
    resume.className = 'button primary';
    resume.type = 'button';
    resume.textContent = `继续上次复习 · 已答 ${draft.choices.length}/${draft.questions.length}`;
    resume.onclick = () => start(draft.questions.map((q) => q.ref), draft);
    actions.append(resume);
  }
  if (due.length) {
    const b = document.createElement('button');
    b.className = 'button primary';
    b.type = 'button';
    b.textContent = `开始复习（${Math.min(due.length, 15)} 题）`;
    b.addEventListener('click', () => start(due.map(([ref]) => ref)));
    actions.append(b);
  }
  const early = entries.slice(due.length);
  if (early.length) {
    const b = document.createElement('button');
    b.className = 'button';
    b.type = 'button';
    b.textContent = `提前复习（${Math.min(early.length, 15)} 题）`;
    b.addEventListener('click', () => start(early.map(([ref]) => ref)));
    actions.append(b);
  }
  status.append(actions);
}

function start(refs: string[], draft?: QuizDraft) {
  if (started) return;

  const questions = refs
    .map((ref) => byRef.get(ref))
    .filter((q): q is BankQuestion => Boolean(q))
    .slice(0, 15);
  if (!questions.length) {
    status.textContent = '当前题库未找到对应题目，原有记录已保留。';
    return;
  }
  const task = currentTask() ?? draft?.task;
  started = true;
  note.textContent = '当天离开后，可从错题本继续上次复习。只保存最近一组。';
  document.getElementById('wrong-list')!.hidden = true;
  window.scrollTo(0, 0);
  filters.hidden = status.hidden = true;
  quizSection.hidden = false;
  title.textContent = `错题复习 · ${questions.length} 题`;
  mountQuiz(
    document.querySelector<HTMLElement>('[data-quiz-root]')!,
    { id: `review-${todayISO()}-${questions.length}`, title: '错题复习', questions },
    (score, total, results) => {
      completeTask(task);
      const p = recordReviewResults(results);
      const next = quizSection.querySelector<HTMLButtonElement>('[data-quiz-next]')!;
      next.hidden = true;
      const again = document.createElement('a');
      again.href = base + 'review/' + location.search;
      again.className = 'button primary';
      again.textContent = '返回错题本';
      next.after(again);
      const left = Object.keys(p.wrong).length;
      note.textContent = `本轮答对 ${score} / ${total}。${left ? `错题本还剩 ${left} 道，按到期日期回来。` : '错题本清空，全部毕业！'}`;
    },
    {
      index: draft?.index ?? 0,
      choices: draft?.choices ?? [],
      save(index, choices) {
        if (index === questions.length) {
          try {
            if (date === todayISO()) localStorage.removeItem(draftKey);
          } catch { /* 本轮已结算。 */ }
          return;
        }
        if (!saveDraft(draftKey, date, { questions, index, choices, task }))
          note.textContent = '本轮无法续答，请在离开前查看成绩。';
      },
    },
  );
}

render();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
window.addEventListener('storage', (event) => {
  if (!started && event.key === draftKey) render();
});
