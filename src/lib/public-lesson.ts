import { english, politics, languageSets, theorySets } from '../data/public-study';
import { englishIndex, englishSkill, englishSteps } from '../data/year';
import { annual, saveYear, unitDay, yearTask, checkYear, dateURL } from './annual';
import { base } from './plan';
import { recordQuizAttempt, todayISO } from './progress';
import { mountQuiz } from './quiz-engine';
import { readDraft, saveDraft } from './quiz-session';

const el = (id: string) => document.getElementById(id)!;
const en = document.querySelector<HTMLElement>('.public-study')!.dataset.kind === 'english';
const kind = en ? 'english' : 'politics';
const count = en ? 200 : politics.length;
const n = unitDay(kind, en ? count : 730);
const lesson = ((n - 1) % count) + 1;
const task = yearTask();
const repeat = en && task?.subject === 'english' && new URLSearchParams(location.search).has('repeat');
const preview = en && task?.subject === 'english' && new URLSearchParams(location.search).has('preview');
const id = preview ? 'english-preview' : repeat ? 'english-review-' + task.date : kind + n;
const url = (num: number) => base + kind + '/?n=' + num;
const link = (key: string, num: number) => {
  const a = el(key) as HTMLAnchorElement;
  if (num < 1 || num > (en ? 200 : 730)) {
    a.hidden = true;
    return;
  }
  a.href = url(num);
};
link('pub-prev', n - 1);
link('pub-next', n + 1);
const select = el('pub-select') as HTMLSelectElement;
select.value = String(lesson);
select.onchange = () => (location.href = url(Number(select.value)));
const note = el('pub-note') as HTMLTextAreaElement;
const label = el('pub-label');
const aid = el('pub-aid');
const model = el('pub-model').querySelector('p')!;
const text = el('pub-text');
const guide = el('pub-guide');
const idx = en ? englishIndex(n) : lesson - 1;
const skill = englishSkill(n);
const set = en ? languageSets[idx] : theorySets[idx];
function tab(num: number, title: string) {
  const a = document.createElement('a');
  a.className = 'y-link';
  a.href = url(num);
  a.textContent = title;
  if (num === lesson) a.setAttribute('aria-current', 'step');
  if (annual().finished[kind + num]) a.append('  ✓');
  el('pub-tabs').append(a);
}

if (en) {
  const e = english[idx];
  label.textContent =
    (repeat ? '真题保持 · 回顾 D' + n : '第 ' + n + ' 天') + '　/　' + englishSteps[skill] + '　·　原创微课';
  el('pub-topic').textContent = e.title;
  el('pub-unit').textContent = '主题 ' + (idx + 1) + ' / 40';
  englishSteps.forEach((title, j) => tab(idx * 5 + j + 1, 'D' + (idx * 5 + j + 1) + '　' + title));
  guide.textContent = [
    '读一遍短文，再遮住词义作答。余下时间精读一段自备真题，记下三个生词。',
    '先读问题，回到原文找依据。圈出主语、范围词和让步关系，判断作者真正支持的结论。',
    '先完成下方完形与排序，再展开原文。注意代词指向、对比关系和句子承接。',
    '不看参考译文，先找主句谓语。标出修饰范围，译完后再核对逻辑和时态。',
    '围绕下方任务独立写作，留 5 分钟检查人称、时态、单复数和是否回应题目。',
  ][skill];
  if (repeat)
    guide.textContent = '先限时练一段自备真题，再回顾这组短文。今天的笔记单独保存。' + guide.textContent;
  if (preview) label.textContent = '开学预习 · 词义辨析 · 不计入 200 天';
  const passage = e.sentences.join(' ');
  text.lang = 'en';
  text.textContent = skill === 2 ? '' : skill === 3 ? e.sentences[1] : passage;
  text.hidden = skill === 2;
  aid.querySelector('summary')!.textContent = skill === 2 ? '做完再看原文和词义' : '查看本组词义';
  const box = aid.querySelector('div')!;
  if (skill === 2) {
    const p = document.createElement('p');
    p.textContent = passage;
    box.append(p);
  }
  for (const [word, meaning] of e.words) {
    const line = document.createElement('div');
    const strong = document.createElement('strong');
    strong.textContent = word;
    line.append(strong, '　' + meaning);
    box.append(line);
  }
  const notice = /通知|招募|倡议/.test(e.writing);
  const letter = /一封|写信|邮件|邀请|申请/.test(e.writing);
  el('pub-write').textContent = ['词汇复述', '定位依据', '衔接笔记', '我的译文', '我的作文'][skill];
  el('pub-prompt').textContent = [
    '用两个目标词各造一句话。明天不看提示再回忆一次。',
    '抄一句关键证据，解释一个干扰项错在哪里。',
    '写出缺失词的作用，并说明首句与结尾如何呼应。',
    '将上方英文长句译成通顺的中文，核对后记录漏译的部分。',
    e.writing + (letter || notice ? ' 建议约 100 词。' : ' 建议写 160–200 词。'),
  ][skill];
  model.textContent = [
    '核对用法和搭配。例句：' + e.sentences[0] + ' ' + e.sentences[1],
    '参考概括：' + e.point + '. 重点对照这句话：' + e.sentences[1] + ' ' + e.translation,
    '原文用 ' + e.blank + '。先找引入部分，再找证据，最后核对结论。' + passage,
    e.translation + '　先核对主语和动作，再看否定、程度和条件有没有改变。',
    (notice
      ? '写清标题、对象、时间和行动方式。把报名或参与步骤单列，最后写发布人和日期。'
      : letter
        ? '开头写称呼和来意，中段放具体信息，结尾给出希望对方采取的行动并署名。'
        : '先提出观点，再用一条证据解释原因，最后说明限制或可行的行动。') +
      ' 可改写的主题句：' +
      e.point +
      '. 检查是否举了具体例子，是否回应全部要求。',
  ][skill];
} else {
  const p = politics[idx];
  const round = Math.floor((n - 1) / politics.length) + 1;
  const stage = task?.date ?? todayISO();
  const output = stage >= '2027-09-01' || round >= 4;
  label.textContent =
    p.module +
    '　/　第 ' +
    round +
    ' 轮　·　' +
    (output ? '材料分析' : round === 1 ? '概念学习' : '闭卷辨析');
  el('pub-topic').textContent = p.title;
  el('pub-unit').textContent = '考点 ' + lesson + ' / ' + count;
  guide.textContent = output
    ? '先把材料中的关键事实写下来，再用本课的原理解释。之后对照参考补全因果链。'
    : round > 1
      ? '遮住旧笔记，先解释为什么另外两个选项不成立。用自备题再检验一次。'
      : '先读概念，合上讲解后独立完成下方练习。';
  text.textContent = p.concept;
  text.hidden = round > 1;
  aid.querySelector('summary')!.textContent = round > 1 ? '核对原理与上一轮笔记' : '关键词与易混点';
  aid.querySelector('div')!.textContent =
    round > 1 ? p.concept + '　' + (annual().writing['politics' + (n - count)] ?? '上轮未留笔记') : p.reason;
  el('pub-write').textContent = output ? '材料题提纲' : '闭卷回忆';
  el('pub-prompt').textContent = output
    ? '从自备真题或近期权威报道选一段材料，写下来源、日期、原理、材料证据和结论。'
    : '用自己的话解释「' + p.title + '」，再写一个容易混淆的说法。';
  model.textContent = p.reason + '　示例要点：' + p.point + '。检查有没有扩大范围或遗漏前提。';
  const groups = [...new Set(politics.map((t) => t.module))];
  for (const group of groups) {
    const button = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = group;
    button.append(summary);
    button.open = group === p.module;
    politics.forEach((item, i) => {
      if (item.module !== group) return;
      const a = document.createElement('a');
      a.href = url(i + 1);
      a.className = 'y-link';
      a.textContent = item.title + (annual().finished[kind + (i + 1)] ? '  ✓' : '');
      if (i === idx) a.setAttribute('aria-current', 'step');
      button.append(a);
    });
    el('pub-tabs').append(button);
  }
}
const selected = en ? [[0, 1, 2, 3, 4], [5], [6, 7], [], []][skill] : [0];
const questions = selected.map((i) => ({
  ...set.questions[i],
  ref: set.id + '#' + i,
  set: set.id,
  setTitle: set.title,
  difficulty: 'basic',
}));
el('pub-quiz').hidden = !questions.length;
if (questions.length) {
  const key = 'yanyuan-public-v1-' + id;
  const date = todayISO();
  const prior = readDraft(key, questions);
  const draft = prior?.questions.length === questions.length ? prior : undefined;
  mountQuiz(
    el('pub-quiz'),
    { id, title: set.title, questions },
    (score, total, results) => {
      recordQuizAttempt('public-' + id, score, results);
      el('pub-state').textContent = '答对 ' + score + ' / ' + total + ' 题';
    },
    {
      index: draft?.index ?? 0,
      choices: draft?.choices ?? [],
      save(index, choices) {
        if (!saveDraft(key, date, { questions, index, choices }))
          el('pub-state').textContent = '本次答题仅当前页面有效';
      },
    },
  );
}
const back = el('pub-back') as HTMLAnchorElement;
if (task) back.href = dateURL(task.date);
else if (n < count) {
  back.href = url(n + 1);
  back.textContent = '下一课 →';
}
note.value = annual().writing[id] ?? '';
function save() {
  saveYear((data) => (data.writing[id] = note.value));
  el('pub-state').textContent = document.getElementById('storage-warning')
    ? '本页暂存'
    : en && skill === 4
      ? note.value.trim().split(/\s+/).filter(Boolean).length + ' 词 · 已保存'
      : '已保存';
}
note.oninput = save;
function status() {
  const { finished } = annual();
  const total = Array.from({ length: count }, (_, i) => finished[kind + (i + 1)]).filter(Boolean).length;
  el('pub-progress').textContent =
    '已完成 ' + total + ' / ' + count + (en ? ' 天　·　40 组主题精读' : ' 个基础考点　·　分轮复习');
  el('pub-complete').textContent = finished[id] ? '已完成 · 再次打卡' : task ? '完成并返回计划' : '完成本课';
}
el('pub-complete').onclick = () => {
  save();
  saveYear((data) => {
    data.finished[id] = true;
    if (!repeat && !preview) data.finished[kind + lesson] = true;
  }, true);
  if (task) {
    checkYear(task.date, task.subject, true);
    location.href = dateURL(task.date);
  } else {
    status();
    el('pub-state').textContent = '已打卡';
  }
};
status();
