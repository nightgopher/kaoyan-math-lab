import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courses, courseMap, chapterOf } from '../src/data/courses.ts';
import { labs } from '../src/data/labs.ts';
import { quizzes } from '../src/data/quizzes.ts';
import katex from 'katex';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lessonsDir = join(root, 'src', 'content', 'lessons');
const LAB_IDS = new Set(['derivative', 'riemann', 'taylor', 'matrix', 'probability', 'limit-cases', 'mvt', 'compose', 'cache', 'paging']);

test('课程数据：章节 id 唯一且序号递增', () => {
  for (const c of courses) {
    const seen = new Set();
    let last = 0;
    for (const ch of c.chapters) {
      assert.ok(!seen.has(ch.id), `${c.id} 章节重复：${ch.id}`);
      seen.add(ch.id);
      const num = Number(ch.id.split('-')[0]);
      assert.ok(num > last, `${c.id} 章节序号未递增：${ch.id}`);
      last = num;
      assert.ok(ch.points.length >= 3, `${c.id}/${ch.id} 考纲要点过少`);
    }
    assert.equal(chapterOf(c.id, c.chapters[0].id), c.chapters[0]);
  }
  assert.equal(courseMap.size, 7);
});

test('实验室注册表：id 与页面组件一一对应', () => {
  assert.equal(labs.length, LAB_IDS.size);
  for (const lab of labs) assert.ok(LAB_IDS.has(lab.id), `未知实验室 id：${lab.id}`);
});

function extractMath(text) {
  // 状态机：先识别 $$ 显示公式围栏，再处理 $ 行内公式，避免成对美元符号错位
  const out = [];
  let buf = '';
  let display = false;
  let inline = false;
  for (let i = 0; i < text.length;) {
    if (!inline && text.startsWith('$$', i)) {
      display = !display;
      if (!display && buf) { out.push(buf); buf = ''; }
      i += 2;
      continue;
    }
    const ch = text[i];
    if (ch === '\\' && i + 1 < text.length && (display || inline)) { buf += ch + text[i + 1]; i += 2; continue; }
    if (ch === '$') {
      if (display) { buf += ch; i++; continue; }
      inline = !inline;
      if (!inline && buf) { out.push(buf); buf = ''; }
      i++;
      continue;
    }
    if (display || inline) buf += ch;
    i++;
  }
  assert.ok(!display && !inline, '公式围栏未闭合');
  return out;
}

function renderTexAll(text, where) {
  const exprs = extractMath(text);
  assert.ok(exprs.length > 0 || !/\$/.test(text), `${where}：$ 符号疑似不成对`);
  for (const expr of exprs) {
    try {
      katex.renderToString(expr, { throwOnError: true });
    } catch (e) {
      assert.fail(`${where}：LaTeX 渲染失败「${expr.slice(0, 60)}」→ ${e.message}`);
    }
  }
}

test('题库：结构正确且全部公式可用 KaTeX 渲染', () => {
  const ids = new Set();
  for (const set of Object.values(quizzes)) {
    assert.ok(!ids.has(set.id), `题组 id 重复：${set.id}`);
    ids.add(set.id);
    assert.ok(set.questions.length >= 4, `${set.id} 题目少于 4 道`);
    set.questions.forEach((q, i) => {
      assert.ok(q.options.length >= 2, `${set.id} 第 ${i + 1} 题选项过少`);
      assert.ok(q.answer >= 0 && q.answer < q.options.length, `${set.id} 第 ${i + 1} 题 answer 越界`);
      assert.ok(q.explain.trim().length > 20, `${set.id} 第 ${i + 1} 题解析过短`);
      assert.ok(q.difficulty === undefined || q.difficulty === 'basic' || q.difficulty === 'advanced', `${set.id} 第 ${i + 1} 题 difficulty 非法`);
      renderTexAll(q.stem, `${set.id}#${i + 1} 题干`);
      q.options.forEach((o, j) => renderTexAll(o, `${set.id}#${i + 1} 选项 ${j}`));
      renderTexAll(q.explain, `${set.id}#${i + 1} 解析`);
    });
  }
});

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
  });
}

function parseFrontmatter(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, `${file} 缺少 frontmatter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w[\w-]*):\s*(.+)$/);
    if (!kv) continue;
    let [, key, raw] = kv;
    if (raw.startsWith('[')) meta[key] = raw.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    else meta[key] = raw.replace(/^['"]|['"]$/g, '');
  }
  for (const key of ['course', 'chapter', 'title', 'subtitle', 'order', 'minutes']) {
    assert.ok(meta[key] !== undefined, `${file} frontmatter 缺少 ${key}`);
  }
  return meta;
}

test('课时：路径、归属、引用与正文公式全部一致', () => {
  const files = walk(lessonsDir);
  assert.ok(files.length >= 6, '课时文件数量异常');
  const seenIds = new Set();
  for (const file of files) {
    const rel = relative(lessonsDir, file);
    const parts = rel.split(/[/\\]/);
    assert.equal(parts.length, 3, `${rel} 必须位于 <course>/<chapter>/<lesson>.md 三层目录`);
    const [courseId, chapterId] = parts;
    assert.ok(courseMap.has(courseId), `${rel} 课程不存在：${courseId}`);
    const text = readFileSync(file, 'utf8');
    const meta = parseFrontmatter(text, rel);
    assert.equal(meta.course, courseId, `${rel} frontmatter.course 与目录不一致`);
    assert.equal(meta.chapter, chapterId, `${rel} frontmatter.chapter 与目录不一致`);
    assert.ok(chapterOf(courseId, chapterId), `${rel} 章节 ${chapterId} 未在课程数据中登记`);
    assert.ok(!seenIds.has(rel), `${rel} 课时重复`);
    seenIds.add(rel);
    if (meta.quiz) assert.ok(quizzes[meta.quiz], `${rel} 引用了不存在的题组：${meta.quiz}`);
    for (const lab of meta.labs ?? []) assert.ok(LAB_IDS.has(lab), `${rel} 引用了不存在的实验室：${lab}`);
    // 正文里的展示公式逐个渲染（构建时 remark-math/rehype-katex 同样会校验，这里提前给出可读报错）
    const body = text.slice(text.indexOf('---', 3) + 3);
    renderTexAll(body, rel);
  }
});

test('课时分布：七门课各有课时，且实验室都被引用', () => {
  const files = walk(lessonsDir);
  const usedLabs = new Set();
  const usedCourses = new Set();
  for (const file of files) {
    const rel = relative(lessonsDir, file);
    usedCourses.add(rel.split(/[/\\]/)[0]);
    const text = readFileSync(file, 'utf8');
    const meta = parseFrontmatter(text, rel);
    for (const lab of meta.labs ?? []) usedLabs.add(lab);
  }
  assert.deepEqual([...usedCourses].sort(), ['architecture', 'calculus', 'linear-algebra', 'networks', 'os', 'probability', 'structures']);
  for (const lab of labs) assert.ok(usedLabs.has(lab.id), `实验室 ${lab.id} 没有任何课时引用`);
});

import { sprint } from '../src/data/sprint.ts';
import { emptyProgress, loadProgress, recordSprintAnswer } from '../src/lib/progress.ts';

test('一天速成：题目、例题、解析、引用和学习时长', () => {
  const ids = new Set(Object.keys(quizzes));
  const stems = new Set();
  assert.equal(sprint.reduce((n, b) => n + b.minutes, 20), 360);
  for (const b of sprint) {
    assert.ok(!ids.has(b.id));
    ids.add(b.id);
    for (const q of b.questions) {
      assert.ok(!stems.has(q.stem));
      stems.add(q.stem);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(Number.isInteger(q.answer) && q.options[q.answer]);
      assert.ok(b.mixed || (q.rule && q.example));
      assert.ok(q.steps.length >= 2);
      for (const t of [q.stem, ...q.options, q.rule, q.example, ...q.steps]) {
        renderTexAll(t, b.title + q.skill);
      }
    }
  }
});

test('一天速成：旧进度兼容，重练不改首答、不重复计分，保留跨日复习', () => {
  const p = emptyProgress();
  delete p.sprint;
  p.xp = 5;
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {getItem: () => JSON.stringify(p)} });
  try {
    const data = loadProgress();
    const ref = sprint[0].id + '#0';
    assert.deepEqual(data.sprint.answers, {});
    recordSprintAnswer(data, ref, -1, false);
    assert.equal(data.wrong[ref].count, 1);
    recordSprintAnswer(data, ref, 1, true);
    assert.deepEqual(data.sprint.answers[ref], { firstCorrect: false, choice: 1 });
    assert.equal(data.wrong[ref].streak, 0);
    recordSprintAnswer(data, ref + '1', 2, true);
    recordSprintAnswer(data, ref + '1', 2, true);
    assert.equal(data.xp, 6);
  } finally {
    if (prior) Object.defineProperty(globalThis, 'localStorage', prior);
    else delete globalThis.localStorage;
  }
});

import { primer, introductions, mixedReview, reference } from '../src/data/primer.ts';

test('讲解、自检和自测回看均能对应到练习，公式可独立渲染', () => {
  const refs = new Set();
  for (const b of sprint.filter(b => !b.mixed)) {
    assert.equal(primer[b.id].length, b.questions.length);
    b.questions.forEach((q,i) => refs.add(b.id+'#'+i));
  }
  const mixed = sprint.find(b => b.mixed);
  assert.equal(mixedReview.length, mixed.questions.length);
  mixedReview.forEach((ref,i) => {
    assert.ok(refs.has(ref));
    assert.equal(sprint.find(b => b.id === ref.split('#')[0]).title, mixed.questions[i].skill);
  });
  for (const l of [...Object.values(primer).flat(), ...Object.values(introductions)]) {
    assert.equal(new Set(l.options).size, 3);
    assert.ok(l.options[l.answer]);
    assert.equal(l.steps.length, 3);
    for (const t of [l.meaning, ...l.steps, l.ask, ...l.options, l.why, l.hint]) {
      assert.ok(t.trim());
      renderTexAll(t, l.title);
    }
  }
  for (const [key,value] of reference) renderTexAll(value,key);
});
