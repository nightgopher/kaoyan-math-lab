import { session, seal, unseal, request, hex, type Session } from './sync-store';
import type { StudyNote } from './progress';
let db: Promise<IDBDatabase> | undefined;
async function file(id: string, value?: string) {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw Error('图片编号有误');
  const client = await (db ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('study-images', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(Error('无法打开图片库'));
  }));
  return new Promise<string | undefined>((resolve, reject) => {
    const t = client.transaction('files', value ? 'readwrite' : 'readonly'),
      store = t.objectStore('files');
    const r = value ? store.put(value, id) : store.get(id);
    t.oncomplete = () => resolve(r.result as string | undefined);
    t.onabort = () => reject(Error('图片保存失败，请检查设备空间'));
  });
}
export async function saveImage(f: File) {
  if (!f.type.startsWith('image/') || f.size > 25000000) throw Error('请选择小于 25 MB 的图片');
  const img = await createImageBitmap(f);
  const c = document.createElement('canvas'),
    scale = Math.min(1, 2400 / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const url = c.toDataURL('image/jpeg', 0.94);
  if (!url.startsWith('data:image/jpeg;base64,')) throw Error('图片解码失败');
  const id = crypto.randomUUID();
  await file(id, url);
  return id;
}
export async function getImage(id: string) {
  const cached = await file(id);
  if (cached) return cached;
  const s = await session(),
    path = 'attachments/' + id;
  const url = await unseal<string>(s, path, await request(s.token, path));
  if (!url.startsWith('data:image/jpeg;base64,')) throw Error('图片格式不符');
  await file(id, url);
  return url;
}
function ids(notes: unknown) {
  return new Set(
    Object.values((notes ?? {}) as Record<string, StudyNote>).flatMap((n) => Object.keys(n.images ?? {})),
  );
}
export async function uploadImages(s: Session, notes: unknown, remote: unknown) {
  const existing = ids(remote);
  for (const id of ids(notes)) {
    if (existing.has(id)) continue;
    const url = await getImage(id),
      path = 'attachments/' + id;
    const tag = hex(await crypto.subtle.sign('HMAC', s.mac, new TextEncoder().encode(id + url)));
    await request(s.token, path, 'POST', await seal(s, path, url), { 'If-Match': 'new', 'X-Photo-Tag': tag });
  }
}
