import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  defaults,
  shift,
  weekday,
  politicalMinutes,
  yearDay,
  englishIndex,
  englishSkill,
  politicsDay,
} from '../src/data/year.ts';
import { english, politics, languageSets, theorySets, publicLink } from '../src/data/public-study.ts';
import { quizzes } from '../src/data/quizzes.ts';

const units = [true, false].flatMap((math) =>
  Array.from({ length: 30 }, (_, i) => ({
    math,
    id: String(math) + i,
    course: math ? 'calculus' : 'structures',
    short: math ? '高数' : '数据结构',
    title: '课时' + i,
  })),
);
const day = (date, s = defaults) => yearDay(s, date, units);
const minutes = (tasks) => tasks.reduce((n, t) => n + t.minutes, 0);

test('在职计划每天不超预算，完整周 20 小时，7 月不自动切换', () => {
  let prev,
    week = 0;
  for (let d = defaults.start; d <= defaults.end; d = shift(d, 1)) {
    const tasks = day(d);
    const wd = weekday(d);
    if (wd === 0) week = 0;
    assert.equal(minutes(tasks), wd >= 5 ? 300 : 120, d);
    assert.ok(
      tasks.every((t) => t.minutes > 0 && t.url && !t.url.includes('undefined')),
      d,
    );
    assert.equal(new Set(tasks.map((t) => t.subject)).size, tasks.length);
    assert.equal(tasks[0].subject, 'english');
    const core = tasks.filter((t) => ['math', 'cs'].includes(t.subject));
    if (wd < 5) {
      assert.equal(core.length, 1);
      assert.notEqual(prev, core[0].subject);
      prev = core[0].subject;
    }
    if (wd >= 5 && d < '2027-10-16') assert.equal(core.length, 2, d);
    week += minutes(tasks);
    if (wd === 6 && d > '2027-01-03') assert.equal(week, 1200);
  }
  assert.ok(day('2026-12-12')[0].title.includes('预习'));
});
test('可延后切换，集中期两门主科每日更新，设置对过去无影响', () => {
  const s = { ...defaults, intensive: true, switchDate: '2027-07-07', intensiveMinutes: 420 };
  assert.deepEqual(day('2027-07-06', s), day('2027-07-06'));
  const previous = {};
  for (let i = 0; i < 20; i++) {
    const tasks = day(shift(s.switchDate, i), s);
    assert.equal(minutes(tasks), 420);
    assert.equal(tasks.length, 4);
    assert.ok(tasks.find((t) => t.subject === 'politics').minutes >= 60);
    for (const t of tasks.filter((t) => t.subject === 'cs' || t.subject === 'math')) {
      assert.notEqual(t.url, previous[t.subject]);
      previous[t.subject] = t.url;
    }
  }
});
test('6 月两轮模拟，每次留连续 180 分钟。考前两套站内卷两科均能进入', () => {
  for (const range of [
    ['2027-06-05', '2027-06-19'],
    ['2027-10-16', '2027-10-23'],
  ]) {
    for (const d of range) {
      const blocks = [d, shift(d, 1)].flatMap((x) => day(x)).filter((t) => t.minutes === 180);
      assert.deepEqual(blocks.map((t) => t.subject).sort(), ['cs', 'math']);
      assert.ok(blocks.every((b) => (d < '2027-07-01' ? b.url === '#year-log' : /exam|paper/.test(b.url))));
    }
  }
});
test('英语前 200 天覆盖全部主题及五项能力，之后进入真题保持', () => {
  assert.equal(english.length, 40);
  assert.equal(shift(defaults.start, 199), '2027-07-19');
  for (let i = 0; i < 200; i++) {
    const en = day(shift(defaults.start, i))[0];
    assert.equal(en.url, 'english/?n=' + (i + 1));
    assert.equal(englishIndex(i + 1), Math.floor(i / 5));
    assert.equal(englishSkill(i + 1), i % 5);
  }
  assert.match(day('2027-07-20')[0].url, /n=1&repeat=201/);
  for (const [i, passage] of english.entries()) {
    assert.equal(passage.sentences.length, 3);
    assert.equal(passage.words.length, 5);
    assert.ok(passage.words.every((pair) => pair.length === 2 && pair.every(Boolean)));
    assert.ok(passage.translation && passage.writing);
    const questions = languageSets[i].questions;
    assert.equal(questions.length, 8);
    assert.ok(questions[6].stem.includes('____'), passage.title);
    assert.equal(questions[6].options[questions[6].answer], passage.blank);
  }
});
test('政治按五个阶段加入，只在有政治任务的日期递进一课', () => {
  assert.equal(politics.length, 30);
  assert.equal(new Set(politics.map((p) => p.module)).size, 6);
  for (const [d, expected] of [
    ['2027-01-04', 0],
    ['2027-01-03', 20],
    ['2027-04-03', 30],
    ['2027-04-04', 30],
    ['2027-07-01', 20],
    ['2027-07-03', 40],
    ['2027-09-01', 30],
    ['2027-09-05', 60],
    ['2027-11-01', 40],
    ['2027-11-06', 75],
  ]) {
    assert.equal(politicalMinutes(d), expected);
  }
  let n = 0;
  for (let d = defaults.start; d <= defaults.end; d = shift(d, 1)) {
    const task = day(d).find((t) => t.subject === 'politics');
    if (task) assert.equal(task.url, 'politics/?n=' + ++n);
  }
  assert.equal(politicsDay(defaults.start, defaults.end), n);
});
test('新增 350 道题的错题引用互不冲突，选项完整且能回到原课', () => {
  const refs = new Set();
  for (const set of [...languageSets, ...theorySets]) {
    assert.ok(!(set.id in quizzes));
    for (const [i, q] of set.questions.entries()) {
      const ref = set.id + '#' + i;
      assert.ok(!refs.has(ref));
      refs.add(ref);
      assert.ok(q.stem && q.explain && q.options[q.answer] && q.options.every(Boolean), ref);
      assert.equal(new Set(q.options).size, q.options.length, ref);
      const { subject, link } = publicLink(set.id, ref);
      const n = Number(link.split('=')[1]);
      assert.equal(subject === 'english' ? languageSets[englishIndex(n)].id : theorySets[n - 1].id, set.id);
      if (subject === 'english') assert.equal(englishSkill(n), i < 5 ? 0 : i === 5 ? 1 : 2);
    }
  }
  assert.equal(refs.size, 350);
  assert.equal(publicLink('ds-tree', 'ds-tree#0'), undefined);
});
