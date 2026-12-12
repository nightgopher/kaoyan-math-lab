import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagnostic, guided, papers, topics, paperTopics, subjectGoals } from '../src/data/math1.ts';
import { numeric, begin, secondsLeft, points } from '../src/lib/math1-score.ts';
import { tex } from '../src/lib/tex.ts';

test('数一三科诊断与专题覆盖，题目选项和公式完整', () => {
  assert.deepEqual([0,1,2].map(s => diagnostic.filter(q => topics[q.topic].subject===s).length),[4,4,4]);
  assert.equal(subjectGoals.reduce((a,b)=>a+b,0),100);
  assert.equal(topics.length,20);
  const items=[...diagnostic,...topics.map(t=>t.exercise),...papers.flatMap(p=>p.choices)];
  const stems = new Set();
  for(const q of items) {
    assert.equal(new Set(q.options).size,4);
    assert.ok(q.options[q.answer]);
    assert.ok(topics[q.topic]);
    assert.ok(q.solution);
    assert.ok(!stems.has(q.stem));
    stems.add(q.stem);
  }
  assert.equal(guided.length,6);
  for (const g of guided) assert.equal(g.steps.length,3);
  JSON.stringify([diagnostic,topics,papers,guided],(_,v)=>{
    if(typeof v==='string') {
      assert.equal(v.split('$').length%2,1);
      assert.ok(!tex(v).includes('katex-error'));
    }
    return v;
  });
});

test('两卷均为 10 选择、6 填空、6 解答，按科目和题型核算 150 分',()=>{
  assert.equal(papers.length,2);
  for(const p of papers){
    assert.deepEqual([p.choices.length,p.blanks.length,p.written.length],[10,6,6]);
    const score=p.written.map(w=>w.steps.reduce((sum,[n])=>sum+n,0));
    assert.deepEqual(score,[10,12,12,12,12,12]);
    const totals=[0,0,0];
    paperTopics(p).forEach((t,i)=>totals[topics[t].subject]+=i<16?5:score[i-16]);
    assert.deepEqual(totals,[86,32,32]);
    for(const b of p.blanks) assert.equal(numeric(b.display.slice(1,-1)),b.value);
  }
});

test('倒计时、空白与零、分数、未交卷、重复勾选、未作答大题均能正确处理',()=>{
  const a=begin(500);
  assert.equal(secondsLeft(a.start,500),10800);
  assert.equal(secondsLeft(a.start,500+10800000),0);
  assert.equal(secondsLeft(a.start,500+10900000),0);
  for (const bad of ['','2/0','NaN','1/2/3','4+1']) assert.ok(Number.isNaN(numeric(bad)));
  assert.equal(numeric('−3 ／ 4'),-.75);
  a.answers[0]='0';
  assert.equal(points(a,0,0,[]),0);
  a.submitted=true;
  assert.equal(points(a,0,0,[]),5);
  assert.equal(points(a,1,0,[]),0);
  a.answers[12]='2/16';
  assert.equal(points(a,12,.125,[]),5);
  a.marks[16]=[0,0,2];
  assert.equal(points(a,16,NaN,[2,2,3,3]),0);
  a.answers[16]='纸上作答';
  assert.equal(points(a,16,NaN,[2,2,3,3]),5);
});
