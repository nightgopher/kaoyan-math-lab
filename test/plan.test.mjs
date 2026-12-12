import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { courses } from '../src/data/courses.ts';
import { quizzes } from '../src/data/quizzes.ts';
import { dateAt, dayAt, phaseFor, planFor, taskCount } from '../src/data/site.ts';
import { written } from '../src/data/written.ts';
import { dailyQuestions, savedQuestions, selectQuestions, followUp, summarize } from '../src/lib/select.ts';
import { simulate, splitAddress } from '../src/lib/memory.ts';
import { loadProgress, recordQuizAttempt, recordReviewResults } from '../src/lib/progress.ts';

const root = new URL('../src/content/lessons/', import.meta.url);
const units = courses.flatMap((c) =>
  c.chapters.flatMap((ch) => {
    const path = c.id + '/' + ch.id + '/';
    const files = readdirSync(new URL(path, root)).filter((x) => x.endsWith('.md'));
    assert.ok(files.length > 0, path);
    return files.map((file) => {
      const body = readFileSync(new URL(path + file, root), 'utf8');
      return {
        id: path + file.slice(0, -3),
        title: body.match(/^title: (.+)$/m)[1],
        quiz: body.match(/^quiz: (.+)$/m)[1],
        course: c.id,
        short: c.short,
      };
    });
  }),
);
const bank = Object.values(quizzes).flatMap((q) =>
  q.questions.map((_, i) => ({ set: q.id, ref: q.id + '#' + i })),
);

test('90 天每种时长都有四项，四阶段无断档，首轮覆盖每课', () => {
  const seen = new Set();
  for (let day = 1; day <= 90; day++) {
    assert.ok(phaseFor(day).start <= day);
    for (let hours = 3; hours <= 8; hours++) {
      const tasks = planFor(units, day, hours);
      assert.equal(tasks.length, 4);
      assert.equal(
        tasks.reduce((sum, b) => sum + b.minutes, 0),
        hours * 60,
      );
      for (const b of tasks) {
        assert.ok(b.title && b.hint && b.url);
        assert.ok(Number.isInteger(b.minutes) && b.minutes >= 0);
        if (day <= 28 && b.url.startsWith('lesson/')) seen.add(b.url);
      }
      if (day >= 71 && day <= 84) {
        const exam = tasks[day % 2 ? 0 : 1];
        assert.equal(exam.minutes, 180);
        assert.match(exam.title, day % 2 ? /数学一/ : /408/);
        if (day >= 75) assert.equal(exam.url, '#offline-paper');
      }
    }
  }
  assert.deepEqual(seen, new Set(units.map((u) => 'lesson/' + u.id + '/')));
});

test('每日五题交替覆盖两科，90 天内的每段连续 46 天都能刷遍当前题库', () => {
  const start = Date.parse('2026-12-12') / 86400000;
  const days = Array.from({ length: 90 }, (_, i) => {
    const items = dailyQuestions(bank, units, start + i);
    assert.deepEqual(dailyQuestions(bank, units, start + i), items);
    assert.equal(new Set(items.map((q) => q.ref)).size, 5);
    const isCs = items.map((q) => /^(ds|co|os|net)-/.test(q.set));
    assert.deepEqual(isCs, [false, true, false, true, !!((start + i) % 2)]);
    return items.map((q) => q.ref);
  });
  const all = new Set(bank.map((q) => q.ref));
  for (let i = 0; i <= days.length - 46; i++) assert.deepEqual(new Set(days.slice(i, i + 46).flat()), all);
  const cs = bank.filter((q) => /^(ds|co|os|net)-/.test(q.set));
  const math = bank.filter((q) => !cs.includes(q));
  assert.deepEqual(
    dailyQuestions(bank, units, start, true),
    [math, cs, math, cs, start % 2 ? cs : math].map((pool, i) => pool[(start * 5 + i * 13) % pool.length]),
  );
});

test('换一组与上一组无重复，分科练习在题库用完前不重抽', () => {
  for (const scope of ['math', 'cs', 'mix', ...courses.map((c) => c.id)]) {
    let prev = [];
    const refs = [];
    for (let round = 1; round <= 12; round++) {
      const group = selectQuestions(bank, units, scope, round).map((q) => q.ref);
      assert.equal(new Set([...prev, ...group]).size, prev.length + group.length, scope);
      refs.push(...group);
      prev = group;
    }
    const sets = new Set(units.filter((u) => u.course === scope).map((u) => u.quiz));
    const pool = bank.filter((q) => sets.has(q.set)).map((q) => q.ref);
    if (pool.length) assert.deepEqual(new Set(refs.slice(0, pool.length)), new Set(pool));
  }
});

test('两份首诊各覆盖 12 课时，旧版答卷保留原题序，损坏的引用不参与计分', () => {
  for (const scope of ['math', 'cs']) {
    const questions = selectQuestions(bank, units, scope, 1);
    assert.equal(new Set(questions.map((q) => q.set)).size, 12);
    const answers = questions.map((q) => quizzes[q.set].questions[Number(q.ref.split('#')[1])].answer);
    for (let i = 0; i < 4; i++) assert.equal(answers.filter((a) => a === i).length, 3);
    const refs = questions.map((q) => q.ref);
    assert.deepEqual(savedQuestions([...bank].reverse(), refs, 12), questions);
    assert.equal(savedQuestions(bank, refs.slice(1), 12), undefined);
    assert.equal(savedQuestions(bank, ['removed#1', ...refs.slice(1)], 12), undefined);
    assert.equal(savedQuestions(bank, [refs[1], ...refs.slice(1)], 12), undefined);
  }
  const legacy = selectQuestions(bank, units, 'math', 1, true);
  assert.deepEqual(
    legacy.slice(0, 4).map((q) => q.ref),
    ['cal-vectors#0', 'math-partial#0', 'math-multiple#0', 'math-flux#0'],
  );
  for (const n of [72, 74])
    assert.deepEqual(
      selectQuestions(bank, units, 'paper', n, true),
      selectQuestions(bank, units, 'paper', n),
    );
});

test('日历跨年、闰日与夏令时不漂移', () => {
  assert.equal(dateAt('2026-12-12', 90), '2027-03-11');
  assert.equal(dateAt('2028-02-28', 2), '2028-02-29');
  for (let day = 1; day <= 90; day++) assert.equal(dayAt('2027-03-01', dateAt('2027-03-01', day)), day);
});

test('两科诊断按学科均分，混合题及分科练习不重复，两份 408 套卷互斥', () => {
  for (const [scope, n] of [['math', 12], ['cs', 12], ['mix', 10], ...courses.map((c) => [c.id, 10])]) {
    const list = selectQuestions(bank, units, scope, 1);
    assert.equal(new Set(list.map((q) => q.ref)).size, n);
    const subjects = list.map((q) => units.find((u) => u.quiz === q.set).course);
    for (const id of new Set(subjects)) {
      if (scope === 'math' || scope === 'cs')
        assert.equal(subjects.filter((v) => v === id).length, scope === 'math' ? 4 : 3);
      else if (scope !== 'mix') assert.equal(id, scope);
    }
  }
  const papers = [72, 74].map((round) => selectQuestions(bank, units, 'paper', round));
  assert.equal(new Set(papers.flat().map((q) => q.ref)).size, 80);
  for (const [i, items] of papers.entries()) {
    assert.equal(items.length, 40);
    assert.equal(written[i].length, 7);
    for (const [ref, ...content] of written[i]) {
      assert.ok(units.some((u) => u.quiz === ref));
      assert.equal(content.length, 3);
      assert.ok(content.every((s) => s.length > 10));
    }
  }
  assert.equal(selectQuestions(bank, units, 'constructor', 1).length, 0);
});
test('Cache 位段可还原地址，FIFO 与 LRU 分别在命中时保持和调整顺序', () => {
  const parts = splitAddress(0x40c7, 32, 64, 4);
  assert.deepEqual(
    parts.map((p) => p.length),
    [19, 7, 6],
  );
  assert.deepEqual(
    parts.map((p) => p.value),
    [2, 3, 7],
  );
  assert.equal(
    splitAddress(0xffffffff, 8, 128, 8)
      .map((s) => s.text)
      .join(''),
    '1'.repeat(32),
  );
  const input = [1, 2, 3, 1, 4, 1];
  const fifo = simulate(input, 3, false),
    lru = simulate(input, 3, true);
  assert.equal(fifo.at(-1).misses, 5);
  assert.equal(lru.at(-1).misses, 4);
  assert.equal(fifo[4].evicted, 1);
  assert.equal(lru[4].evicted, 2);
});

test('旧进度加载时保留记录，408 错题连续复习五次后移出', () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let raw = JSON.stringify({ version: 1, completed: { prior: 123 }, xp: 13, additional: { prior: true } });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => raw,
      setItem: (_, s) => {
        raw = s;
      },
    },
  });
  try {
    const p = loadProgress();
    assert.equal(p.plan.hours, 5);
    assert.equal(p.completed.prior, 123);
    const ref = 'os-paging#2';
    const attempt = recordQuizAttempt('sample', 0, [{ index: 0, ref, correct: false }]);
    const item = attempt.wrong[ref];
    assert.equal(item.interval, 1);
    item.reason = '计算失误';
    item.memo = '先核对单位';
    raw = JSON.stringify(attempt);
    const right = recordReviewResults([{ index: 0, ref, correct: true }], item.due);
    assert.equal(right.wrong[ref].streak, 1);
    const again = recordReviewResults([{ index: 0, ref, correct: false }], item.due + 60_000);
    assert.equal(again.wrong[ref].interval, 1);
    assert.equal(again.wrong[ref].streak, 0);
    assert.equal(again.wrong[ref].count, 2);
    assert.equal(again.wrong[ref].memo, item.memo);
    assert.equal(again.wrong[ref].reason, item.reason);
    for (const days of [3, 7, 15, 30, undefined]) {
      const before = loadProgress().wrong[ref];
      const correct = [{ index: 0, ref, correct: true }];
      assert.deepEqual(recordReviewResults(correct, before.due - 1).wrong[ref], before);
      const p = recordReviewResults(correct, before.due);
      assert.equal(p.wrong[ref]?.interval, days);
    }
    assert.equal(loadProgress().completed.prior, 123);
    assert.deepEqual(JSON.parse(raw).additional, { prior: true });
  } finally {
    if (prior) Object.defineProperty(globalThis, 'localStorage', prior);
    else delete globalThis.localStorage;
  }
});

test('3 小时整卷日只计算当日主科，调整学习时长后仍保留选做打卡', () => {
  assert.deepEqual(taskCount(71, 3, [0]), { count: 1, total: 1, done: true });
  assert.equal(taskCount(72, 3, [0, 2, 3]).done, false);
  assert.equal(taskCount(72, 3, [1, 2, 3]).done, true);
  assert.equal(taskCount(72, 5, [1, 2, 3]).count, 3);
  assert.equal(taskCount(85, 3, [1, 2, 3]).done, false);
});

test('跨章抽题时题干不依赖前一道题', () => {
  for (const set of Object.values(quizzes)) {
    for (const q of set.questions) assert.doesNotMatch(q.stem, /续上题|接上题|如上题|同上题/);
  }
});

test('空卷和漏题不能进错题本，首选项按有效答案核分', () => {
  const qs = [
    { ref: 'a#0', answer: 0 },
    { ref: 'b#1', answer: 1 },
    { ref: 'c#0', answer: 0 },
  ];
  assert.deepEqual(summarize(qs, {}), { results: [], correct: 0, missed: [], skipped: 3 });
  const partial = summarize(qs, { 0: 0, 2: 1 });
  assert.equal(partial.correct, 1);
  assert.equal(partial.skipped, 1);
  assert.deepEqual(partial.missed, [qs[2]]);
  assert.deepEqual(
    partial.results.map((r) => r.index),
    [0, 2],
  );
});

test('诊断再练只抽错题所在课时的新题，优先覆盖不同课时', () => {
  for (const scope of ['cs', 'math', 'mix', ...courses.map((c) => c.id)]) {
    const items = selectQuestions(bank, units, scope, 1);
    assert.deepEqual(followUp(bank, items, []), []);
    const missed = items.slice(0, 3);
    const sets = new Set(missed.map((q) => q.set));
    const seen = new Set(items.map((q) => q.ref));
    const pool = bank.filter((q) => sets.has(q.set) && !seen.has(q.ref));
    const next = followUp(bank, items, missed);
    assert.equal(new Set(next.map((q) => q.ref)).size, Math.min(5, pool.length));
    assert.ok(next.every((q) => pool.includes(q)));
    const distinct = new Set(pool.map((q) => q.set));
    assert.deepEqual(new Set(next.slice(0, distinct.size).map((q) => q.set)), distinct);
  }
});
