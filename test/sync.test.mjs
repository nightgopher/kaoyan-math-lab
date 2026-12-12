import { test } from 'node:test';
import assert from 'node:assert/strict';
import { merge, validate, progressKey as k, same } from '../src/lib/sync-merge.ts';
const doc = () => ({
  [k]: {
    version: 1,
    plan: { entries: { 1: { checked: [0] } } },
    days: [],
    wrong: { a: { memo: 'a' } },
    annual: { writing: { english1: 'draft' }, logs: { '2027-03-05': { done: ['english'] } } },
  },
});
test('independent edits, removals, checks and new work converge on both clients', () => {
  const b = doc(),
    l = doc(),
    r = doc();
  l[k].days.push('2027-03-05');
  r[k].days.push('2027-03-06');
  l[k].annual.logs['2027-03-05'].done.push('math');
  r[k].annual.logs['2027-03-05'].done.push('politics');
  l[k].annual.writing.english2 = 'hi';
  r[k].annual.writing.english3 = 'there';
  delete l[k].wrong.a;
  r[k].wrong.b = { count: 1 };
  l[k].plan.entries[1].checked = [];
  r[k].plan.entries[1].checked.push(3);
  const { result, conflicts } = merge(b, l, r);
  assert.equal(conflicts.length, 0);
  assert.ok(same(result, merge(b, r, l).result));
  assert.deepEqual(result[k].annual.logs['2027-03-05'].done, ['english', 'math', 'politics']);
  assert.deepEqual(result[k].plan.entries[1].checked, [3]);
  assert.deepEqual(result[k].wrong, { b: { count: 1 } });
  assert.equal(result[k].annual.writing.english2, 'hi');
  assert.equal(result[k].annual.writing.english3, 'there');
});
test('same note changed offline asks for a choice and preserves independent work', () => {
  const b = doc(),
    l = doc(),
    r = doc();
  l[k].annual.writing.english1 = 'device';
  r[k].annual.writing.english1 = 'cloud';
  const { conflicts } = merge(b, l, r);
  assert.equal(conflicts.length, 1);
  assert.equal(merge(b, l, r, { [conflicts[0].path]: 'remote' }).result[k].annual.writing.english1, 'cloud');
  assert.equal(merge(b, l, r, { [conflicts[0].path]: 'local' }).result[k].annual.writing.english1, 'device');
});
test('reject unrelated storage, future versions and bad keys', () => {
  for (const x of [{ token: {} }, { [k]: { version: 2 } }, JSON.parse('{"__proto__":{}}')])
    assert.throws(() => validate(x));
  assert.deepEqual(merge({}, doc(), {}).result, doc());
  assert.deepEqual(merge({}, {}, doc()).result, doc());
});
