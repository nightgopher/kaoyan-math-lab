import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyProgress,
  saveProgress,
  studyNote,
  recordReviewResults,
  recordQuizAttempt,
} from '../src/lib/progress.ts';
import { merge, progressKey } from '../src/lib/sync-merge.ts';
test('旧错题毕业保留批注，复发保留历次选项与图解', () => {
  let raw;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => raw, setItem: (_, v) => (raw = v) },
  });
  const ref = 'test#0';
  let p = emptyProgress();
  p.wrong[ref] = { count: 3, streak: 0, due: 1, last: 0, interval: 1, memo: '定义域', reason: '审题' };
  saveProgress(p);
  for (let i = 0; i < 5; i++)
    p = recordReviewResults([{ index: 0, ref, correct: true, choice: 2 }], p.wrong[ref].due);
  assert.equal(p.wrong[ref], undefined);
  assert.ok(p.notes[ref].archived);
  assert.equal(p.notes[ref].memo, '定义域');
  Object.assign(studyNote(p, ref), { images: { abc: 1 }, rank: 3, tags: '反例' });
  saveProgress(p);
  p = recordQuizAttempt('test', 0, [{ index: 0, ref, correct: false, choice: 0 }]);
  assert.equal(p.wrong[ref].count, 4);
  assert.equal(p.wrong[ref].reason, '审题');
  assert.equal(p.notes[ref].archived, undefined);
  assert.equal(p.notes[ref].images.abc, 1);
  assert.equal(p.notes[ref].rank, 3);
  assert.deepEqual(
    Object.values(p.notes[ref].history).map((x) => x.choice),
    [2, 2, 2, 2, 2, 0],
  );
});
test('异端新增笔记图解和批注可以合并，正文冲突交给用户', () => {
  const wrap = (n) => ({ [progressKey]: { ...emptyProgress(), notes: { a: n } } });
  const local = wrap({ updated: 1, text: 'A' }),
    remote = wrap({ updated: 2, images: { abc: 1 } });
  const { result, conflicts } = merge({}, local, remote);
  assert.equal(conflicts.length, 0);
  assert.deepEqual(result[progressKey].notes.a, { updated: 2, text: 'A', images: { abc: 1 } });
  assert.equal(merge({}, local, wrap({ text: 'B' })).conflicts.length, 1);
});
