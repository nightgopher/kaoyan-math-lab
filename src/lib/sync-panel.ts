import {
  capture,
  login,
  logout,
  session,
  syncNow,
  ResolveNotes,
  record,
  versions,
  readVersion,
  seal,
  unseal,
  activeKey,
  statusKey,
  type Restore,
  type Version,
} from './sync-store';
import { progressKey, validate, object, type Snapshot } from './sync-merge';
import { connectAlbum } from './sync-photos';

const el = (id: string) => document.getElementById('sync-' + id)!;
const msg = el('message');
const code = el('code') as HTMLInputElement;
const list = el('list') as HTMLSelectElement;
const form = el('login') as HTMLFormElement;
let hold: Restore | undefined;
let history: Version[] = [];
let busy = false;
const time = (stamp: number) => new Date(stamp).toLocaleString('zh-CN', { hour12: false });
const signed = () => localStorage.getItem(activeKey) === '1';
function say(text: string, error = false) {
  msg.textContent = text;
  msg.toggleAttribute('data-error', error);
}
function render() {
  const on = signed();
  el('title').textContent = on ? '学习记录' : '个人登录';
  el('badge').textContent = on ? '自动同步已开启' : '本机学习';
  form.hidden = on;
  for (const name of ['connected', 'history', 'album']) el(name).hidden = !on;
}
function resolve(e: ResolveNotes) {
  const box = el('conflicts');
  box.replaceChildren();
  box.hidden = false;
  const picks: Record<string, 'local' | 'remote'> = {};
  for (const [i, item] of e.list.entries()) {
    const p = document.createElement('p');
    p.textContent = item.path
      .replace(progressKey, '学习记录')
      .replace('annual / writing', '公共课笔记')
      .replace('annual / logs', '每日复盘');
    box.append(p);
    for (const side of ['local', 'remote'] as const) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'choice-' + i;
      radio.onchange = () => (picks[item.path] = side);
      const v = item[side];
      label.append(
        radio,
        side === 'local' ? '本机　' : '云端　',
        v === undefined ? '已删除' : typeof v === 'string' ? v : JSON.stringify(v),
      );
      box.append(label);
    }
  }
  const apply = document.createElement('button');
  apply.className = 'button primary';
  apply.textContent = '按选择合并';
  apply.onclick = () => {
    if (Object.keys(picks).length !== e.list.length) {
      say('每项都需要选择保留哪份记录。', true);
      return;
    }
    run(() => syncNow({ pending: e, picks }).then(finish));
  };
  box.append(apply);
}
async function run(action: () => Promise<unknown>) {
  if (busy) return;
  busy = true;
  el('panel')
    .querySelectorAll('button')
    .forEach((b) => (b.disabled = true));
  say('正在核对个人记录…');
  try {
    await action();
  } catch (e) {
    if (e instanceof ResolveNotes) {
      resolve(e);
      await readList().catch(() => {});
    }
    say(e instanceof Error ? e.message : '暂时无法同步，学习可继续。', true);
  } finally {
    busy = false;
    render();
    el('panel')
      .querySelectorAll('button')
      .forEach((b) => (b.disabled = false));
  }
}
async function readList() {
  history = await versions(await session());
  list.replaceChildren(
    ...history.map((v) => new Option('版本 ' + v.id + ' · ' + time(v.stamp), String(v.id))),
  );
  if (!history.length) list.append(new Option('尚无云端记录', ''));
  el('preview').hidden = !history.length;
  el('undo').hidden = !(await record('undo'));
}
async function finish({ id }: { id: number }) {
  hold = undefined;
  el('conflicts').hidden = el('preview-box').hidden = true;
  say(id ? '同步完成 · 版本 ' + id + '\n' + time(Date.now()) : '已连接。完成第一次学习后会自动同步。');
  await readList();
}
function preview(data: Snapshot, title: string) {
  validate(data);
  const p = data[progressKey];
  const year = p?.annual;
  const days = object(year) && object(year.logs) ? Object.keys(year.logs).length : 0;
  const wrong = object(p?.wrong) ? Object.keys(p.wrong).length : 0;
  hold = { data, before: capture(), head: history[0]?.id ?? 0 };
  el('summary-record').textContent =
    title +
    '\n四科复盘 ' +
    days +
    ' 天 · 站内错题 ' +
    wrong +
    ' 道 · 已学课时 ' +
    (object(p?.completed) ? Object.keys(p.completed).length : 0) +
    ' 课';
  el('preview-box').hidden = false;
  say('已读取预览，当前进度未修改。');
}
form.onsubmit = (e) => {
  e.preventDefault();
  run(async () => {
    await login(code.value);
    code.value = '';
    render();
    await syncNow().then(finish);
  });
};
el('out').onclick = () =>
  run(async () => {
    el('conflicts').replaceChildren();
    el('conflicts').hidden = el('preview-box').hidden = true;
    document.getElementById('album-list')!.replaceChildren();
    document.getElementById('album-view')!.hidden = true;
    document.querySelector<HTMLImageElement>('#album-view img')!.removeAttribute('src');
    hold = undefined;
    try {
      await logout();
      say('已退出。本机学习进度保留。');
    } catch {
      say('本机已退出，未能通知服务端注销本次登录。', true);
    }
  });
el('go').onclick = () => run(() => syncNow().then(finish));
el('read').onclick = () =>
  run(async () => {
    await readList();
    say('历史版本已刷新。');
  });
list.onchange = () => {
  el('preview-box').hidden = true;
  hold = undefined;
};
el('preview').onclick = () =>
  run(async () => {
    const id = Number(list.value);
    preview(await readVersion(await session(), id), '云端版本 ' + id);
  });
el('undo').onclick = () =>
  run(async () => {
    const old = await record('undo');
    if (old) preview(old, '本机上次副本');
  });
el('restore').onclick = () => {
  if (!hold || !confirm('将用预览中的记录替换本机和云端学习进度，保留云端历史。确认恢复？')) return;
  run(async () => finish(await syncNow(undefined, hold)));
};
const download = el('export');
if (download) {
  download.onclick = () =>
    run(async () => {
      const a = document.createElement('a');
      const file = await seal(await session(), 'study', capture());
      a.download = '燕园学习记录-' + new Date().toISOString().slice(0, 10) + '.yystudy';
      a.href = URL.createObjectURL(new Blob([file]));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      say('已生成加密文件，请另存到独立设备。');
    });
  const picker = el('import') as HTMLInputElement;
  picker.onchange = () => {
    const file = picker.files?.[0];
    picker.value = '';
    if (file)
      run(async () => {
        if (file.size > 4194304) throw Error('备份文件超过限制。');
        preview(await unseal<Snapshot>(await session(), 'study', await file.arrayBuffer()), file.name);
      });
  };
}
try {
  render();
  connectAlbum();
  if (signed()) {
    const last = JSON.parse(localStorage.getItem(statusKey) ?? '{}');
    say(last.error ?? (last.at ? '上次同步 ' + time(last.at) : '已登录，点击立即同步。'));
    run(async () => {
      await readList();
      say(
        last.error ??
          (last.at
            ? '上次同步 ' + time(last.at) + '\n点击「立即同步」核对最新进度。'
            : '已登录，点击立即同步。'),
      );
    });
  }
} catch {
  say('本机存储不可用，请确认浏览器设置。', true);
}
