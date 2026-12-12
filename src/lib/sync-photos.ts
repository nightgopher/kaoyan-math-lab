import { hex, request, session, seal, unseal, json, type Session } from './sync-store';
type Card = { id: string; title: string; subject: string; note: string; reason: string; level: number };
type Photo = { card: Card; jpeg: string };
const el = (id: string) => document.getElementById('album-' + id)!;
let port: MessagePort | undefined;
let seq = 0;
let busy = false;
const enc = new TextEncoder();
const native = async <T>(op: string, data: unknown = {}) => {
  if (!port) throw Error('拍题通道尚未就绪，重新打开同步页再试。');
  const channel = port;
  return new Promise<T>((resolve, reject) => {
    const id = ++seq;
    const timer = window.setTimeout(() => reject(Error('读取照片超时，请重试。')), 30000);
    channel.onmessage = (event) => {
      const resp = JSON.parse(event.data);
      if (resp.id !== id) return;
      clearTimeout(timer);
      if (resp.error) reject(Error(resp.error));
      else resolve(resp.value);
    };
    channel.postMessage(JSON.stringify({ op, id, data }));
  });
};
const image = async (s: Session, id: string) => {
  const photo = await unseal<Photo>(s, 'photo/' + id, await request(s.token, 'photos/' + id));
  if (photo.card.id !== id || !photo.jpeg.startsWith('/9j/')) throw Error('照片内容不完整。');
  return photo;
};
const label = (text: string) => {
  el('status').textContent = text;
};
function render(photos: Record<string, string>) {
  const ids = Object.keys(photos);
  el('list').replaceChildren(
    ...ids.map((id, i) => {
      const a = document.createElement('button');
      a.className = 'button';
      a.textContent = '照片 ' + (ids.length - i);
      a.onclick = () =>
        run(async (s) => {
          const { card, jpeg } = await image(s, id);
          const v = el('view');
          v.querySelector('img')!.src = 'data:image/jpeg;base64,' + jpeg;
          v.querySelector('h3')!.textContent = card.title || '错题照片';
          v.querySelector('p')!.textContent = [card.reason, card.note].filter(Boolean).join('\n');
          v.hidden = false;
          label('已解密第 ' + (ids.length - i) + ' 张照片');
        });
      return a;
    }),
  );
  return ids;
}
async function run(fn: (s: Session) => Promise<void>) {
  if (busy) return;
  busy = true;
  label('正在核对拍题备份…');
  const buttons = document.querySelectorAll<HTMLButtonElement>('#sync-panel button');
  buttons.forEach((b) => (b.disabled = true));
  try {
    await fn(await session());
  } catch (e) {
    label(e instanceof Error ? e.message : '备份中断。已完成的照片会保留。');
  } finally {
    busy = false;
    buttons.forEach((b) => (b.disabled = false));
  }
}
async function album(s: Session) {
  return json<Record<string, string>>(await request(s.token, 'photos'));
}
export function connectAlbum() {
  el('read').onclick = () =>
    run(async (s) => label('云端共 ' + render(await album(s)).length + ' 张，点击可解密查看。'));
  if (!el('save')) return;
  window.addEventListener('message', (e) => {
    if (
      e.data === 'yanyuan-photos-v1' &&
      e.ports.length &&
      location.origin === 'https://appassets.androidplatform.net' &&
      (!e.origin || e.origin === 'null' || e.origin === location.origin)
    ) {
      port = e.ports[0];
      port.start();
    }
  });
  el('save').onclick = () => {
    if (
      !confirm(
        '仅将 App 错题本中的照片和笔记加密备份，不读取系统相册。同一张照片的旧云端备注会更新成本机版本。请保持此页打开。',
      )
    )
      return;
    run(async (s) => {
      const cards = await native<Card[]>('list');
      const all = await album(s);
      let saved = 0;
      for (const [i, card] of cards.entries()) {
        label('备份 ' + (i + 1) + ' / ' + cards.length);
        const tag = hex(await crypto.subtle.sign('HMAC', s.mac, enc.encode(JSON.stringify(card))));
        if (all[card.id] === tag) continue;
        const jpeg = await native<string>('image', card.id);
        const packet = await seal(s, 'photo/' + card.id, { card, jpeg });
        await request(s.token, 'photos/' + card.id, 'POST', packet, {
          'If-Match': all[card.id] ?? 'new',
          'X-Photo-Tag': tag,
        });
        all[card.id] = tag;
        saved++;
      }
      render(all);
      label('已备份 ' + saved + ' 张，跳过未修改的 ' + (cards.length - saved) + ' 张。');
    });
  };
  el('restore').onclick = () => {
    if (!confirm('从云端恢复本机缺少的错题照片？已有照片和笔记保持原样。')) return;
    run(async (s) => {
      const held = new Set((await native<Card[]>('list')).map((c) => c.id));
      const missing = render(await album(s)).filter((id) => !held.has(id));
      for (const [i, id] of missing.entries()) {
        label('恢复 ' + (i + 1) + ' / ' + missing.length);
        await native('restore', await image(s, id));
      }
      label('已恢复 ' + missing.length + ' 张缺失照片。');
    });
  };
}
