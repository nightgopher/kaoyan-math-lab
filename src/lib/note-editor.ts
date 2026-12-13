import { loadProgress, saveProgress, studyNote, type StudyNote } from './progress';
import { saveImage, getImage } from './note-images';
import '../styles/notes.css';

export const ranks = ['不收藏', '普通收藏', '重点掌握', '考前必看'];
export const groups: Record<string, string> = {
  math: '数学一',
  cs: '408',
  english: '英语一',
  politics: '政治',
};
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const x = document.createElement(tag);
  x.className = cls;
  x.textContent = text;
  return x;
}
export function action(label: string, click: () => void) {
  const b = make('button', label, 'button');
  b.type = 'button';
  b.onclick = click;
  return b;
}
async function preview(box: HTMLElement, text: string, images: string[]) {
  const body = make('div');
  box.replaceChildren(body);
  const katex = text.includes('$') ? (await import('katex')).default : null;
  const used = new Set<string>();
  function image(id: string) {
    const img = make('img');
    img.alt = '正在读取图解';
    img.loading = 'lazy';
    used.add(id);
    getImage(id)
      .then((url) => {
        img.src = url;
        img.alt = '笔记图解';
      })
      .catch(() => (img.alt = '暂时无法读取图解，请登录并联网重试'));
    return img;
  }
  for (const line of text.split('\n')) {
    const row = make(line.startsWith('## ') ? 'h3' : 'div');
    for (const part of line
      .replace(/^## /, '')
      .replace(/^- /, '• ')
      .split(/(\$[^$\n]+\$|\*\*.+?\*\*|\[图:[a-f0-9-]{36}\])/g)) {
      if (part.startsWith('**') && part.endsWith('**')) row.append(make('strong', part.slice(2, -2)));
      else if (katex && /^\$[^$]+\$$/.test(part)) {
        const node = make('span');
        katex.render(part.slice(1, -1), node, {
          throwOnError: false,
          trust: false,
          maxSize: 8,
          maxExpand: 300,
        });
        row.append(node);
      } else if (images.includes(part.slice(3, -1)) && part.startsWith('[图:'))
        row.append(image(part.slice(3, -1)));
      else row.append(part);
    }
    body.append(row);
  }
  for (const id of images) if (!used.has(id)) body.append(image(id));
}
export function noteEditor(ref: string, title?: string, subject?: string, opened = false) {
  const details = make('details', '', 'note-editor'),
    summary = make('summary', '写笔记 · 收藏');
  details.append(summary);
  function build() {
    const initial = loadProgress(),
      n = studyNote(initial, ref);
    const box = make('div', '', 'note-fields');
    const status = make('small', '自动保存到本机');
    status.setAttribute('role', 'status');
    const text = make('textarea');
    text.rows = 4;
    text.placeholder = '写下自己的理解，或粘贴图片…';
    text.value = n.text ?? '';
    text.setAttribute('aria-label', '笔记正文');
    const tags = make('input');
    tags.placeholder = '标签，用空格或逗号分开';
    tags.value = n.tags ?? '';
    tags.setAttribute('aria-label', '自定义标签');
    const rank = make('select');
    rank.setAttribute('aria-label', '收藏分级');
    ranks.forEach((s, i) => rank.add(new Option(s, String(i))));
    rank.value = String(n.rank ?? 0);
    function save(change: (note: StudyNote) => void) {
      const p = loadProgress(),
        note = studyNote(p, ref);
      if (title && !note.title) note.title = title;
      if (subject && !note.subject) note.subject = subject;
      change(note);
      note.updated = Date.now();
      status.textContent = saveProgress(p) ? '已保存到本机' : '存储不足，请复制笔记后再离开';
      summary.textContent = ranks[note.rank ?? 0] && note.rank ? '★ ' + ranks[note.rank] : '编辑笔记';
    }
    if (ref.startsWith('own-')) {
      const heading = make('input');
      heading.value = n.title ?? '';
      heading.placeholder = '知识点标题';
      heading.setAttribute('aria-label', '知识点标题');
      heading.oninput = () => save((v) => (v.title = heading.value));
      const group = make('select');
      for (const [key, value] of Object.entries(groups)) group.add(new Option(value, key));
      group.value = n.subject ?? 'math';
      group.onchange = () => save((v) => (v.subject = group.value));
      box.append(heading, group);
    }
    const pair = make('div', '', 'note-pair');
    pair.append(tags, rank);
    const view = make('div', '', 'note-view'),
      thumbs = make('div', '', 'note-thumbs');
    const files = make('input');
    files.type = 'file';
    files.accept = 'image/*';
    files.multiple = true;
    files.hidden = true;
    const pics = new Set(Object.keys(n.images ?? {}));
    const paint = () => preview(view, text.value, [...pics]);
    function thumb(id: string) {
      const fig = make('figure'),
        img = make('img');
      img.alt = '图解';
      getImage(id)
        .then((x) => (img.src = x))
        .catch(() => (img.alt = '离线'));
      fig.append(
        img,
        action('插入正文', () => {
          text.setRangeText('[图:' + id + ']', text.selectionStart, text.selectionEnd, 'end');
          text.dispatchEvent(new Event('input'));
          text.focus();
        }),
        action('移除', () => {
          if (!confirm('从这篇笔记移除图解？历史备份仍会保留。')) return;
          pics.delete(id);
          fig.remove();
          text.value = text.value.replaceAll('[图:' + id + ']', '');
          save((v) => {
            delete v.images?.[id];
            v.text = text.value;
          });
          paint();
        }),
      );
      thumbs.append(fig);
    }
    async function attach(items: File[]) {
      for (const f of items) {
        try {
          status.textContent = '正在保存图解…';
          const id = await saveImage(f);
          pics.add(id);
          save((v) => ((v.images ??= {})[id] = Date.now()));
          thumb(id);
          paint();
        } catch {
          status.textContent = '无法保存，请选用 25 MB 以内的图片并检查存储空间。';
        }
      }
    }
    files.onchange = () => {
      attach(Array.from(files.files ?? []));
      files.value = '';
    };
    details.onpaste = (e) => {
      const items = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'));
      if (items.length) {
        e.preventDefault();
        attach(items);
      }
    };
    text.oninput = () => {
      save((v) => (v.text = text.value));
      paint();
    };
    tags.oninput = () => save((v) => (v.tags = tags.value));
    rank.onchange = () => save((v) => (v.rank = Number(rank.value)));
    const tools = make('div', '', 'note-tools');
    tools.append(
      action('＋ 添加图片', () => files.click()),
      status,
    );
    box.append(
      pair,
      text,
      files,
      tools,
      thumbs,
      make('small', '可粘贴图片 · **粗体** · ## 标题 · $公式$'),
      view,
    );
    for (const id of pics) thumb(id);
    paint();
    if (n.reason || n.memo) box.append(make('p', [n.reason, n.memo].filter(Boolean).join(' · ')));
    const history = Object.entries(n.history ?? {}).sort((a, b) => b[1].at - a[1].at);
    if (history.length) {
      const log = make('details', '', 'note-log');
      log.append(make('summary', '答题与订正 · ' + history.length + ' 次'));
      for (const [id, event] of history) {
        const input = make('input');
        input.placeholder = '补充这一次的订正思路';
        input.value = event.correction ?? '';
        input.oninput = () =>
          save((v) => {
            const row = v.history?.[id];
            if (row) row.correction = input.value;
          });
        log.append(
          make(
            'p',
            new Date(event.at).toLocaleString('zh-CN') +
              ' · ' +
              (event.review ? '复习' : '作答') +
              (event.choice != null && event.choice >= 0
                ? ' ' + String.fromCharCode(65 + event.choice)
                : '') +
              (event.correct ? ' ✓ 正确' : ' · 错误'),
          ),
          input,
        );
      }
      box.append(log);
    }
    details.replaceChildren(summary, box);
  }
  details.ontoggle = (e) => {
    if (e.target === details && details.open) build();
  };
  if (opened) details.open = true;
  return details;
}
