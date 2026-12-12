import { loadProgress, saveProgress, recordSprintAnswer } from './progress';

export function mountSprint() {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const topics = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-block]'));
  const questions = Array.from(document.querySelectorAll<HTMLTemplateElement>('template[data-ref]')).map(t => ({
    template: t,
    ref: t.dataset.ref!,
    block: t.dataset.blockId!,
    answer: Number(t.dataset.answer),
    mixed: t.dataset.mixed === 'yes',
  }));
  type Item = typeof questions[number];
  const work = get('work');
  const content = get('content');
  const schedule = get<HTMLDetailsElement>('schedule');
  const small = matchMedia('(max-width: 800px)');
  schedule.open = !small.matches;
  small.addEventListener('change', () => schedule.open = !small.matches);

  let progress = loadProgress();
  const result = (q: Item) => progress.sprint.answers[q.ref];
  const missed = (q: Item) => result(q) && result(q).choice !== q.answer;
  const group = (block: string) => questions.filter(q => q.block === block);
  const remaining = () => questions.filter(q => !result(q));
  const wrong = () => questions.filter(missed);
  const firstScore = (items: Item[]) => items.filter(q => result(q)?.firstCorrect).length;
  let retry: Item[] = [];
  let repeatGroup = false;
  let current = questions.find(q => q.ref === progress.sprint.current) ?? remaining()[0] ?? questions[0];

  // 切题时合并最新站点进度，以免覆盖其他标签页里的学习记录。
  function save(q: Item, choice?: number) {
    progress = loadProgress();
    progress.sprint.current = q.ref;
    if (choice !== undefined) recordSprintAnswer(progress, q.ref, choice, choice === q.answer);
    get('storage-warning').hidden = saveProgress(progress);
  }

  function update() {
    const count = questions.length - remaining().length;
    get('done').textContent = count + ' / ' + questions.length + ' 题';
    get<HTMLProgressElement>('meter').value = count;
    const redo = get<HTMLButtonElement>('redo');
    redo.disabled = !wrong().length;
    redo.textContent = '重练错题（' + wrong().length + '）';
    for (const button of topics) {
      const items = group(button.dataset.block!);
      const complete = items.every(result);
      button.classList.toggle('complete', complete);
      button.querySelector('.order')!.textContent = complete ? '✓' : String(topics.indexOf(button)+1).padStart(2,'0');
      button.setAttribute('aria-current', String(button.dataset.block === current.block));
    }
  }

  function focusWork() {
    if (small.matches) schedule.open = false;
    work.focus({ preventScroll: true });
    if (work.getBoundingClientRect().top < 0 || small.matches) work.scrollIntoView({ block: 'start' });
  }

  function button(label: string, handler: () => void, style = 'button') {
    const b = document.createElement('button');
    b.className = style;
    b.textContent = label;
    b.onclick = handler;
    return b;
  }

  function navigate(q: Item, fresh = false) {
    current = q;
    save(q);
    show(fresh);
    focusWork();
  }

  function openTopic(id: string) {
    retry = [];
    const items = group(id);
    navigate(items.find(q => !result(q)) ?? items[0]);
  }

  function numbers() {
    const items = retry.length ? retry : group(current.block);
    const row = get('numbers');
    row.replaceChildren();
    if (retry.length) {
      row.textContent = '第 ' + (retry.indexOf(current)+1) + ' / ' + retry.length + ' 题';
      return;
    }
    items.forEach((q, i) => {
      const mark = !result(q) ? '' : missed(q) ? '错' : '对';
      const b = button(String(i+1), () => navigate(q), 'jump');
      b.setAttribute('aria-label', '第' + (i+1) + '题 ' + (mark || '未答'));
      b.setAttribute('aria-current', String(q === current));
      if (mark) b.dataset.mark = mark;
      row.append(b);
    });
  }

  function show(fresh = false) {
    const q = current;
    update();
    const title = topics.find(b => b.dataset.block === q.block)!.dataset.name!;
    get('topic').textContent = (retry.length ? (repeatGroup ? '整组重练 · ' : '错题重练 · ') : '') + title;
    numbers();
    content.replaceChildren(q.template.content.cloneNode(true));
    const choices = content.querySelector<HTMLElement>('.choices')!;
    const options = Array.from(choices.querySelectorAll<HTMLButtonElement>('button'));
    const method = content.querySelector<HTMLElement>('.method');
    const next = get('advance');
    const toggle = get('toggle');
    const reviewing = retry.length > 0;
    if (method && reviewing) method.hidden = true;
    if (reviewing) {
      content.querySelector('.question-head strong')!.textContent = '独立重做';
    }
    let locked = false;
    function reveal(visible: boolean) {
      choices.hidden = !visible;
      get('paper').hidden = visible;
      toggle.textContent = visible ? '收起选项' : '展开选项';
      toggle.setAttribute('aria-expanded', String(visible));
    }
    reveal(!q.mixed);
    toggle.onclick = () => reveal(choices.hidden);

    function judge(choice: number, restore = false) {
      if (locked) return;
      locked = true;
      const correct = choice === q.answer;
      if (!restore) save(q, choice);
      update();
      numbers();
      reveal(true);
      toggle.hidden = get('skip').hidden = true;
      options.forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) b.classList.add('is-correct');
        if (i === choice && !correct) b.classList.add('is-wrong');
      });
      const verdict = content.querySelector<HTMLElement>('.quiz-verdict')!;
      verdict.classList.add(correct ? 'right' : 'wrong');
      verdict.textContent = (correct ? '✓ 答对了' : choice < 0 ? '已加入错题' : '选了 ' + 'ABCD'[choice] + '，再想一遍')
        + ' · 正确答案 ' + 'ABCD'[q.answer];
      get('solution').hidden = get('again').hidden = next.hidden = false;
      get('again').onclick = () => navigate(q, true);
      const list = reviewing ? retry : questions;
      const following = list[list.indexOf(q)+1];
      next.textContent = !following ? '查看报告 →' : reviewing || following.block === q.block
        ? '下一题 →' : '下一专题 →';
      next.onclick = () => following ? navigate(following, reviewing) : report();
      const items = group(q.block);
      if (!reviewing && items.every(result)) {
        const repeat = button('本组重新练习（保留首答）', () => {
          repeatGroup = true;
          retry = items;
          navigate(items[0], true);
        }, 'text-button');
        repeat.id = 'repeat';
        content.append(repeat);
      }
      if (!restore) {
        next.focus({ preventScroll: true });
        if (next.getBoundingClientRect().bottom > innerHeight - 12) next.scrollIntoView({block:'end'});
      }
    }

    options.forEach((b, i) => b.onclick = () => judge(i));
    get('skip').onclick = () => judge(-1);
    if (!fresh && result(q)) judge(result(q).choice, true);

  }

  function redo() {
    repeatGroup = false;
    retry = wrong();
    if (retry.length) navigate(retry[0], true);
  }

  function report() {
    retry = [];
    progress = loadProgress();
    update();
    topics.forEach(b => b.removeAttribute('aria-current'));
    get('numbers').replaceChildren();
    get('topic').textContent = '学习报告';
    content.replaceChildren();
    const summary = document.createElement('p');
    const n = questions.length - remaining().length;
    summary.textContent = n ? '已答 ' + n + ' 题，首次答对 ' + firstScore(questions) + ' 题。'
      + (wrong().length ? '还有 ' + wrong().length + ' 题需要重练。' : '目前没有待重练的错题。')
      : '先看例题，再用纸笔独立计算。选完立即判分，不会的题可以直接看解法。';
    content.append(summary);
    const list = document.createElement('div');
    list.className = 'breakdown';
    for (const topic of topics) {
      const id = topic.dataset.block!;
      const items = group(id);
      const done = items.filter(result).length;
      const errors = items.filter(missed).length;
      const row = button(topic.dataset.name!, () => openTopic(id), 'report-row');
      const score = document.createElement('span');
      score.textContent = done ? '首答对 ' + firstScore(items) + '/' + done + ' · '
        + (errors ? errors + ' 题待练' : done === items.length ? '已完成' : '剩 ' + (items.length-done) + ' 题')
        : '未开始 · ' + items.length + ' 题';
      row.append(score);
      list.append(row);
    }
    content.append(list);
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(button('返回当前题', () => navigate(current)));
    if (wrong().length) actions.append(button('重练错题', redo, 'button primary'));
    if (remaining().length) actions.append(button('继续未答题 →', () => navigate(remaining()[0]), 'button primary'));
    content.append(actions);
    focusWork();
  }

  topics.forEach(b => b.onclick = () => openTopic(b.dataset.block!));
  get('recap').onclick = report;
  get('redo').onclick = redo;
  show();
}
