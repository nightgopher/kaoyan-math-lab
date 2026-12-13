import { noteEditor, make, groups, ranks, action } from './note-editor';
import { loadProgress, saveProgress, studyNote } from './progress';
import { base, unitsOnPage } from './plan';
import { publicLink } from '../data/public-study';
import type { BankQuestion } from './bank';
const el = (id: string) => document.getElementById('note-' + id)!;
const questions = JSON.parse(el('bank').textContent!) as BankQuestion[];
const bank = new Map(questions.map((q) => [q.ref, q]));
const units = unitsOnPage();
const group = el('subject') as HTMLSelectElement,
  query = el('find') as HTMLInputElement;
for (const [key, label] of Object.entries(groups)) group.add(new Option(label, key));
let tab = 0,
  open = '';
const filters = ['全部', '收藏', '重点掌握', '个人批注', '图解', '高频错题', '已掌握', '考前必看'];
const tabs = filters.map((name, i) =>
  action(name, () => {
    tab = i;
    open = '';
    draw();
  }),
);
el('tabs').append(...tabs);
function draw() {
  const p = loadProgress(),
    list = el('list');
  list.replaceChildren();
  tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === tab)));
  const refs = [...new Set([...Object.keys(p.notes ?? {}), ...Object.keys(p.wrong)])];
  const entries = refs
    .map((ref) => ({ ref, n: studyNote(p, ref) }))
    .sort((a, b) => (b.n.updated ?? 0) - (a.n.updated ?? 0));
  let count = 0;
  for (const { ref, n } of entries) {
    const q = bank.get(ref),
      unit = units.find((u) => u.quiz === q?.set);
    const pub = q && publicLink(q.set, ref);
    const sub = n.subject ?? pub?.subject ?? (unit?.math === false ? 'cs' : 'math');
    if (group.value && group.value !== sub) continue;
    const rank = n.rank ?? 0,
      images = Object.keys(n.images ?? {}).length;
    const corrections = Object.values(n.history ?? {})
      .map((h) => h.correction)
      .filter(Boolean)
      .join(' ');
    if (
      ![
        true,
        rank > 0,
        rank === 2,
        n.text || n.memo || corrections,
        images,
        (n.mistakes ?? 0) >= 2,
        n.archived && !p.wrong[ref],
        rank === 3,
      ][tab]
    )
      continue;
    const title = n.title ?? (q ? q.setTitle + ' · 第 ' + (Number(ref.split('#')[1]) + 1) + ' 题' : ref);
    const haystack = [
      title,
      groups[sub],
      n.text,
      n.tags,
      n.reason,
      n.memo,
      corrections,
      q?.stem,
      ...(q?.options ?? []),
      q?.explain,
    ]
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .toLowerCase();
    if (
      !query.value
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((t) => haystack.includes(t))
    )
      continue;
    count++;
    const card = make('article', '', 'paper note-card');
    const state = p.wrong[ref] ? '复习中' : n.archived ? '已掌握' : '';
    card.append(
      make(
        'small',
        [
          groups[sub],
          rank ? '★ ' + ranks[rank] : '',
          state,
          n.mistakes ? '错过 ' + n.mistakes + ' 次' : '',
          images ? images + ' 张图' : '',
        ]
          .filter(Boolean)
          .join('　·　'),
      ),
      make('h2', title),
    );
    if (q) {
      const stem = make('div', '', 'note-stem');
      stem.innerHTML = q.stem;
      const explain = make('details');
      explain.append(make('summary', '选项与解析'));
      const body = make('div');
      body.innerHTML =
        q.options.map((o, i) => '<p>' + String.fromCharCode(65 + i) + '. ' + o + '</p>').join('') +
        '<b>答案 ' +
        String.fromCharCode(65 + q.answer) +
        '</b><p>' +
        q.explain +
        '</p>';
      const link = make('a', '回到课程 →');
      link.href = base + (pub?.link ?? (unit ? 'lesson/' + unit.id + '/' : 'sprint/'));
      explain.append(body, link);
      card.append(stem, explain);
    }
    if (n.tags) card.append(make('small', n.tags));
    const excerpt = [n.text, n.memo].filter(Boolean).join(' · ');
    if (excerpt) card.append(make('p', excerpt.slice(0, 160), 'note-excerpt'));
    const editor = noteEditor(ref, undefined, undefined, open === ref);
    editor.querySelector('summary')!.textContent = '查看与编辑笔记';
    editor.addEventListener('toggle', () => {
      if (!editor.open && editor.isConnected) {
        open = '';
        draw();
      }
    });
    card.append(editor);
    list.append(card);
  }
  el('count').textContent = '当前 ' + count + ' 篇　·　共 ' + refs.length + ' 篇';
  if (!count)
    list.append(
      make(
        'p',
        refs.length
          ? '没有匹配的笔记，试试换个筛选条件。'
          : '做题后点「写笔记」，或新建一篇独立的知识点笔记。',
        'paper',
      ),
    );
}
el('create').onclick = () => {
  const p = loadProgress();
  open = 'own-' + crypto.randomUUID();
  Object.assign(studyNote(p, open), {
    title: '未命名笔记',
    subject: group.value || 'math',
    updated: Date.now(),
  });
  if (!saveProgress(p)) {
    alert('存储空间不足');
    return;
  }
  query.value = '';
  tab = 0;
  draw();
};
group.onchange = query.oninput = () => {
  open = '';
  draw();
};
draw();
window.addEventListener('pageshow', (e) => {
  if (e.persisted) draw();
});
