import { begin, points, secondsLeft, numeric, type Attempt } from './math1-score';

type View = 'home' | 'diag' | 'learn' | 'coach' | 'exam' | 'results';
interface State {
  diag: Record<number, number>;
  learn: Record<number, number>;
  exams: Record<string, Attempt>;
  selected: string;
  lesson: number;
  view: View;
}

const key = 'math1-practice-v1';
const get = (id: string) => document.getElementById('m-' + id)!;
const templates = (selector: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<HTMLTemplateElement>(selector));
const el = (tag: string, text = '', cls = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
};
function btn(text: string, action: () => void, style = 'button') {
  const node = document.createElement('button');
  node.textContent = text;
  node.className = style;
  node.onclick = action;
  return node;
}
const total = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const kind = (i: number) => (i < 10 ? '选择题' : i < 16 ? '填空题' : '解答题');
const letters = 'ABCD';

export function mountMathOne() {
  const subjects = templates('[data-subject]').map((t) => ({
    name: t.dataset.subject!,
    target: Number(t.dataset.target),
  }));
  const topics = templates('[data-topic-name]').map((t) => ({
    name: t.dataset.topicName!,
    subject: Number(t.dataset.course),
    t,
  }));
  const quick = (type: 'diag' | 'learn') =>
    templates('[data-quick="' + type + '"]').map((t) => ({
      topic: Number(t.dataset.unit),
      answer: Number(t.dataset.key),
      t,
    }));
  const diag = quick('diag'),
    learn = quick('learn');
  const papers = templates('[data-paper]').map((t) => ({
    id: t.dataset.paper!,
    name: t.dataset.name!,
    items: templates('[data-question]', t.content).map((q) => {
      const steps = Array.from(q.content.querySelectorAll<HTMLElement>('[data-points]')).map((n) =>
        Number(n.dataset.points),
      );
      return {
        t: q,
        topic: Number(q.dataset.question),
        answer: Number(q.dataset.key),
        steps,
        max: total(steps) || 5,
      };
    }),
  }));
  const state: State = { diag: {}, learn: {}, exams: {}, selected: 'a', lesson: 0, view: 'home' };
  const notice = (s: string) => {
    get('notice').hidden = false;
    get('notice').textContent = s;
  };
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(key) || '{}'));
  } catch {
    notice('无法读取本机记录，本次从空白进度开始。');
  }
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      notice('当前浏览器无法保存进度，请不要刷新页面。');
    }
  };
  const paper = () => papers.find((p) => p.id === state.selected)!;
  const attempt = () => state.exams[state.selected];
  const running = () => !!attempt() && !attempt().submitted;
  const earned = (i: number) => {
    const { answer, steps } = paper().items[i];
    return points(attempt(), i, answer, steps);
  };
  const wrongTopics = () =>
    diag.filter((q, i) => state.diag[i] !== undefined && state.diag[i] !== q.answer).map((q) => q.topic);
  const pending = () => wrongTopics().filter((i) => state.learn[i] !== learn[i].answer);
  const focus = () => {
    get('main').focus({ preventScroll: true });
    if (get('tabs').getBoundingClientRect().top < 0) get('tabs').scrollIntoView({ block: 'start' });
  };

  function confirmAction(title: string, note: string, action: () => void) {
    const dialog = get('confirm') as HTMLDialogElement;
    get('dialog-title').textContent = title;
    get('dialog-note').textContent = note;
    dialog.returnValue = '';
    dialog.onclose = () => {
      if (dialog.returnValue === 'confirm') action();
    };
    dialog.showModal();
  }

  let diagnosticIndex = diag.findIndex((_, i) => state.diag[i] === undefined);
  let reviewing = false;
  let returnQuestion: number | undefined;

  function go(view: View, initial = false) {
    if (running()) view = 'exam';
    if (view !== 'exam') reviewing = false;
    state.view = view;
    for (const name of ['home', 'diag', 'learn', 'coach', 'exam', 'results']) get(name).hidden = name !== view;
    get('tabs')
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((b) => {
        b.disabled = running() && b.dataset.view !== 'exam';
        b.setAttribute('aria-current', String(b.dataset.view === view));
      });
    if (view === 'diag') diagnostic();
    if (view === 'learn') study();
    if (view === 'exam') {
      if (running() || reviewing) question();
      else choosePaper();
    }
    if (view === 'results') results();
    get('start').textContent = running()
      ? '继续限时卷 →'
      : Object.keys(state.diag).length === diag.length
        ? '查看诊断结果 →'
        : Object.keys(state.diag).length
          ? '继续诊断 →'
          : '开始 12 题诊断 →';
    save();
    if (!initial) focus();
  }

  function openTopic(i: number, from?: number) {
    state.lesson = i;
    returnQuestion = from;
    go('learn');
  }
  function quickQuestion(type: 'diag' | 'learn', i: number, root: HTMLElement) {
    const q = (type === 'diag' ? diag : learn)[i];
    root.append(q.t.content.cloneNode(true));
    const opts = Array.from(root.querySelectorAll<HTMLButtonElement>('.quiz-option'));
    const picked = state[type][i];
    const actions = el('div', '', 'm-actions');
    const respond = (j: number) => {
      state[type][i] = j;
      save();
      if (type === 'diag') diagnostic();
      else study();
      get(type).querySelector('.explain')?.scrollIntoView({ block: 'nearest' });
    };
    opts.forEach((b, j) => {
      b.disabled = picked !== undefined;
      b.onclick = () => respond(j);
      if (picked !== undefined) {
        if (j === q.answer) b.classList.add('is-correct');
        else if (j === picked) b.classList.add('is-wrong');
      }
    });
    if (picked === undefined) actions.append(btn('不会，查看解法', () => respond(-1), 'text-button'));
    else {
      const feedback = root.querySelector<HTMLElement>('.explain')!;
      feedback.hidden = false;
      feedback.prepend(
        el('strong', (picked === q.answer ? '答对了' : '需要复习') + ' · 答案 ' + letters[q.answer]),
      );
      if (type === 'learn')
        actions.append(
          btn('再试一次', () => {
            delete state.learn[i];
            save();
            study();
          }),
        );
      const last = type === 'diag' ? i === diag.length - 1 : i === learn.length - 1;
      actions.append(
        btn(
          last
            ? type === 'diag'
              ? '查看诊断'
              : '开始选卷'
            : '下一' + (type === 'diag' ? '题' : '节') + ' →',
          () => {
            if (type === 'diag') {
              diagnosticIndex = last ? -1 : i + 1;
              go('diag');
            } else if (last) go('exam');
            else openTopic(i + 1);
          },
          'button primary',
        ),
      );
    }
    root.append(actions);
  }

  function diagnostic() {
    const root = get('diag');
    root.replaceChildren();
    const i = diagnosticIndex;
    if (i >= 0) {
      root.append(
        el('h2', '三科诊断 · ' + (i + 1) + ' / ' + diag.length),
        el(
          'p',
          subjects[topics[diag[i].topic].subject].name +
            ' · 先独立算，不会就选「不会」。本次只定位薄弱点。',
          'quiet',
        ),
      );
      quickQuestion('diag', i, root);
      if (i > 0)
        root.append(
          btn(
            '上一题',
            () => {
              diagnosticIndex--;
              go('diag');
            },
            'text-button',
          ),
        );
      return;
    }
    root.append(
      el('h2', '先补哪一科？'),
      el('p', '下列题目只检测基础。每科 4 题，不能据此预测整卷分数。'),
    );
    const order = subjects
      .map((s, k) => ({
        name: s.name,
        failures: wrongTopics().filter((i) => topics[i].subject === k),
      }))
      .sort((a, b) => b.failures.length - a.failures.length);
    for (const s of order) {
      const row = el('div', '', 'diagnosis');
      row.append(el('strong', s.name + ' · ' + (4 - s.failures.length) + '/4'));
      if (!s.failures.length) row.append(el('span', '基础题全对，转入限时训练。'));
      for (const t of s.failures)
        row.append(
          btn(topics[t].name + (state.learn[t] === learn[t].answer ? ' ✓' : ' →'), () => openTopic(t)),
        );
      root.append(row);
    }
    if (pending().length)
      root.append(
        btn(
          '先补「' + topics[pending()[0]].name + '」',
          () => openTopic(pending()[0]),
          'button primary',
        ),
      );
    else root.append(btn('去做限时卷', () => go('exam'), 'button primary'));
    root.append(
      btn(
        '重做诊断',
        () =>
          confirmAction('重新诊断？', '将清除 12 道诊断记录。专题和试卷记录保留。', () => {
            state.diag = {};
            diagnosticIndex = 0;
            go('diag');
          }),
        'text-button',
      ),
    );
  }

  function study() {
    const root = get('learn');
    const i = state.lesson,
      t = topics[i];
    const grid = el('div', '', 'study-grid'),
      menu = el('div', '', 'topic-list'),
      body = el('article');
    root.replaceChildren(grid);
    grid.append(menu, body);
    const select = document.createElement('select');
    select.setAttribute('aria-label', '切换专题');
    for (const [j, topic] of topics.entries()) {
      const label =
        (state.learn[j] === learn[j].answer ? '✓ ' : pending().includes(j) ? '待补 · ' : '') +
        topic.name;
      if (j === 0 || topic.subject !== topics[j - 1].subject)
        menu.append(el('h3', subjects[topic.subject].name));
      const b = btn(label, () => openTopic(j), 'topic');
      b.setAttribute('aria-current', String(j === i));
      menu.append(b);
      select.add(new Option(label, String(j), false, j === i));
    }
    select.onchange = () => openTopic(Number(select.value));
    body.append(select);
    if (returnQuestion !== undefined)
      body.append(
        btn(
          '← 返回原卷第 ' + (returnQuestion + 1) + ' 题',
          () => {
            attempt().cursor = returnQuestion!;
            reviewing = true;
            go('exam');
          },
          'text-button',
        ),
      );
    body.append(el('h2', t.name), t.t.content.cloneNode(true), el('h3', '换一道，自己算'));
    quickQuestion('learn', i, body);
    const next = pending().find((j) => j !== i);
    if (next !== undefined)
      body.append(btn('补下一个薄弱点 · ' + topics[next].name, () => openTopic(next), 'text-button'));
  }

  function choosePaper() {
    const root = get('exam');
    root.replaceChildren(
      el('h2', '选一套没做过的卷子'),
      btn('先跟练大题，再计时 →', () => go('coach'), 'text-button'),
      el(
        'p',
        '每套 150 分，限时 180 分钟。训练卷为原创，A 卷侧重基础，B 卷侧重综合。今天只需完成一套。',
      ),
      el(
        'p',
        '准备纸笔。开始后计时不中断，刷新可续答，到时自动交卷。请只开一个答题标签页。交卷前不显示答案。',
        'quiet',
      ),
    );
    for (const p of papers) {
      const record = state.exams[p.id];
      const row = el('div', '', 'diagnosis');
      row.append(el('strong', p.name));
      const start = () => {
        state.selected = p.id;
        state.exams[p.id] = begin();
        reviewing = false;
        go('exam');
      };
      if (record)
        row.append(
          btn('查看估分', () => {
            state.selected = p.id;
            go('results');
          }),
        );
      row.append(
        btn(
          record ? '重新开卷' : '开始计时 →',
          () =>
            confirmAction(
              p.name,
              record
                ? '重新计时会覆盖这套卷的答题和自评记录，另一套卷不受影响。'
                : '确认已备好纸笔，开始 180 分钟倒计时？',
              start,
            ),
          'button primary',
        ),
      );
      root.append(row);
    }
    root.append(
      el('p', '选择题每题 5 分。填空只需录入数值，可写分数。解答题需留存纸面步骤，交卷后逐项勾选自评。'),
    );
  }

  function finish() {
    if (!running()) return;
    attempt().submitted = true;
    reviewing = false;
    const dialog = get('confirm') as HTMLDialogElement;
    if (dialog.open) dialog.close('cancel');
    go('results');
  }

  function clock() {
    if (!running()) return;
    const left = secondsLeft(attempt().start, Date.now());
    if (!left) {
      finish();
      return;
    }
    const out = document.getElementById('m-clock');
    if (out)
      out.textContent =
        '剩余 ' + Math.floor(left / 60) + ' 分 ' + String(left % 60).padStart(2, '0') + ' 秒';
  }

  function question() {
    const root = get('exam'),
      p = paper(),
      a = attempt(),
      i = a.cursor,
      q = p.items[i];
    const locked = a.submitted;
    const jump = (n: number) => {
      a.cursor = n;
      go('exam');
    };
    const tools = el('div', '', 'm-actions');
    const timer = el('strong');
    timer.id = 'm-clock';
    const numbers = el('div', '', 'numbers');
    const body = el('article', '', 'sheet-body');
    root.replaceChildren(tools, numbers, body);
    tools.append(el('strong', p.name));
    if (locked) tools.append(btn('返回估分', () => go('results')));
    else
      tools.append(
        timer,
        btn('交卷', () => {
          const count = p.items.filter((_, j) => !a.answers[j]?.trim()).length;
          confirmAction(
            '确认交卷？',
            count
              ? '还有 ' + count + ' 题未作答，将按零分计。提交后不能改答案。'
              : '提交后不能修改答案，请确认已记录大题作答情况。',
            finish,
          );
        }),
      );
    function grid() {
      numbers.replaceChildren();
      p.items.forEach((_, j) => {
        const done = !!a.answers[j]?.trim();
        const status = locked
          ? j >= 16 && done && !a.reviewed.includes(j)
            ? '待评'
            : earned(j) + '分'
          : done
            ? '已答'
            : '未答';
        const b = btn(String(j + 1), () => jump(j), 'num');
        b.append(el('small', status));
        b.setAttribute('aria-current', String(j === i));
        b.dataset.done = String(done);
        numbers.append(b);
      });
    }
    grid();
    const head = el('h2');
    const refresh = () => {
      head.textContent =
        '第 ' + (i + 1) + ' 题 · ' + kind(i) + ' · ' + (locked ? earned(i) + ' / ' : '') + q.max + ' 分';
      grid();
    };
    body.append(head, q.t.content.cloneNode(true));
    refresh();
    function record(value: string) {
      if (locked) return;
      if (!secondsLeft(a.start, Date.now())) {
        finish();
        return;
      }
      a.answers[i] = value;
      save();
      grid();
    }
    const field = body.querySelector<HTMLInputElement | HTMLTextAreaElement>('.response');
    if (field) {
      field.value = a.answers[i] ?? '';
      field.readOnly = locked;
      if (i < 16) {
        const warn = el('p', '', 'invalid');
        field.after(warn);
        field.oninput = () => {
          const invalid = field.value.trim() && !Number.isFinite(numeric(field.value));
          warn.textContent = invalid
            ? '格式无效。请写整数、小数或分数，分母不能为零。此输入按未答处理。'
            : '';
          record(invalid ? '' : field.value);
        };
      } else field.oninput = () => record(field.value);
      const note = body.querySelector<HTMLButtonElement>('.paper-note');
      if (note) {
        note.hidden = locked;
        note.onclick = () => {
          if (!field.value.trim()) {
            field.value = '已在纸上作答';
            record(field.value);
          }
        };
      }
    }
    const opts = Array.from(body.querySelectorAll<HTMLButtonElement>('.quiz-option'));
    opts.forEach((b, j) => {
      const chosen = a.answers[i] === String(j);
      b.setAttribute('aria-pressed', String(chosen));
      b.disabled = locked;
      if (locked && j === q.answer) b.classList.add('is-correct');
      if (locked && chosen && j !== q.answer) b.classList.add('is-wrong');
      b.onclick = () => {
        record(String(j));
        opts.forEach((node) => node.setAttribute('aria-pressed', String(node === b)));
      };
    });
    if (locked) {
      const explanation = body.querySelector<HTMLElement>('.explain')!;
      explanation.hidden = false;
      if (!a.answers[i]?.trim()) explanation.prepend(el('p', '此题未作答，计 0 分。'));
      if (i < 10 && a.answers[i])
        explanation.prepend(el('p', '你的选择　' + letters[Number(a.answers[i])]));
      if (i >= 16) {
        explanation.querySelectorAll<HTMLInputElement>('input').forEach((box, j) => {
          box.disabled = !a.answers[i]?.trim();
          box.checked = a.marks[i]?.includes(j) ?? false;
          box.onchange = () => {
            a.marks[i] = Array.from(explanation.querySelectorAll<HTMLInputElement>('input')).flatMap(
              (n, k) => (n.checked ? [k] : []),
            );
            a.reviewed = a.reviewed.filter((n) => n !== i);
            save();
            refresh();
            const confirm = body.querySelector<HTMLButtonElement>('.confirm-mark');
            if (confirm) confirm.textContent = '确认本题估分';
          };
        });
        if (a.answers[i]?.trim())
          body.append(
            btn(
              a.reviewed.includes(i) ? '本题已评 · 继续' : '确认本题估分',
              () => {
                if (!a.reviewed.includes(i)) a.reviewed.push(i);
                const pending = p.items.findIndex(
                  (_, j) => j >= 16 && a.answers[j]?.trim() && !a.reviewed.includes(j),
                );
                if (pending === -1) go('results');
                else jump(pending);
              },
              'button primary confirm-mark',
            ),
          );
      }
      body.append(
        btn('回看知识点 · ' + topics[q.topic].name, () => openTopic(q.topic, i), 'text-button'),
      );
    }
    const nav = el('div', '', 'm-actions');
    if (i) nav.append(btn('← 上一题', () => jump(i - 1)));
    if (i < p.items.length - 1) nav.append(btn('下一题 →', () => jump(i + 1), 'button primary'));
    else if (locked) nav.append(btn('查看估分', () => go('results')));
    else nav.append(btn('检查并交卷', () => tools.querySelector('button')!.click(), 'button primary'));
    body.append(nav);
    clock();
  }

  function results() {
    const root = get('results');
    root.replaceChildren();
    const finished = papers.filter((p) => state.exams[p.id]?.submitted);
    if (!finished.length) {
      root.append(
        el('h2', '还没有已交卷的成绩'),
        el('p', '完成一套卷后，这里会显示三科得分、距目标的差距和对应失分题。'),
        btn('去选卷', () => go('exam'), 'button primary'),
      );
      return;
    }
    if (!attempt()) state.selected = finished[0].id;
    const p = paper(),
      a = attempt();
    const review = (j: number) => {
      a.cursor = j;
      reviewing = true;
      go('exam');
    };
    const scored = p.items.map((q, i) => ({ i, topic: q.topic, score: earned(i), max: q.max }));
    const pending = scored.filter(({ i }) => i >= 16 && a.answers[i]?.trim() && !a.reviewed.includes(i));
    const score = total(scored.map((q) => q.score));
    const nav = el('div', '', 'm-actions');
    for (const f of finished)
      nav.append(
        btn(
          f.name,
          () => {
            state.selected = f.id;
            go('results');
          },
          f === p ? 'button primary' : 'button',
        ),
      );
    root.append(nav);
    if (pending.length) {
      root.append(
        el('h2', '还有 ' + pending.length + ' 道解答题待自评'),
        el('p', '以下分数包含当前勾选的步骤，未勾选项暂按零分。请只给交卷前已写出并且正确的步骤计分。'),
        btn(
          '从第 ' + (pending[0].i + 1) + ' 题开始自评 →',
          () => review(pending[0].i),
          'button primary',
        ),
      );
    }
    root.append(
      el('h2', (pending.length ? '暂计 ' : '本卷估分 ') + score + ' / 150 分'),
      el(
        'p',
        (pending.length
          ? '完成自评后再看目标差距。'
          : score < 100
            ? '距 100 分还差 ' + (100 - score) + ' 分。'
            : '本卷已达到 100 分练习目标。') + '分步给分为本站练习标准，不能预测正式考试成绩。',
        'quiet',
      ),
    );
    const totals = el('div', '', 'totals');
    root.append(totals);
    function breakdown(title: string, rows: typeof scored, goal: number) {
      const points = total(rows.map((r) => r.score)),
        max = total(rows.map((r) => r.max));
      const line = el('div', '', 'break-line');
      const bar = document.createElement('progress');
      bar.max = max;
      bar.value = points;
      bar.setAttribute('aria-label', title);
      line.append(el('span', title), bar, el('b', points + ' / ' + max), el('span', '目标 ' + goal));
      totals.append(line);
    }
    [0, 10, 16].forEach((start, j) =>
      breakdown(kind(start), scored.slice(start, [10, 16, 22][j]), [40, 20, 40][j]),
    );
    subjects.forEach((s, j) =>
      breakdown(
        s.name,
        scored.filter((q) => topics[q.topic].subject === j),
        s.target,
      ),
    );

    const lost = scored
      .filter((r) => r.score < r.max && !pending.includes(r))
      .sort((x, y) => y.max - y.score - (x.max - x.score));
    root.append(el('h3', lost.length ? '按失分从高到低复习' : '逐题回看'));
    for (const q of lost) {
      const row = el('div', '', 'loss');
      row.append(
        el('span', '第 ' + (q.i + 1) + ' 题 · 少 ' + (q.max - q.score) + ' 分'),
        btn(topics[q.topic].name, () => openTopic(q.topic, q.i), 'text-button'),
        btn('看解析', () => review(q.i)),
      );
      root.append(row);
    }
    root.append(
      btn('查看完整答卷', () => review(0)),
      btn('返回选卷', () => go('exam'), 'text-button'),
    );
  }
  document.querySelectorAll<HTMLButtonElement>('.m1 [data-view]').forEach(
    (b) =>
      (b.onclick = () => {
        reviewing = false;
        returnQuestion = undefined;
        if (b.dataset.view === 'learn' && pending().length) state.lesson = pending()[0];
        go(b.dataset.view as View);
      }),
  );
  get('start').onclick = () => {
    if (Object.keys(state.diag).length === diag.length) diagnosticIndex = -1;
    go('diag');
  };
  if (attempt()?.submitted && state.view === 'exam') state.view = 'results';
  go(state.view, true);
  window.setInterval(clock, 1000);
  document.addEventListener('visibilitychange', clock);
}
