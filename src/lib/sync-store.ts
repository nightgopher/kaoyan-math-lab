import {
  isPaper,
  mathKey,
  progressKey,
  validate,
  same,
  merge,
  type Conflict,
  type Snapshot,
} from './sync-merge';

const production = 'https://sync-study.hwj123hwj.asia/v1/';
const api = location.hostname === '127.0.0.1' ? 'http://127.0.0.1:18746/v1/' : production;
const enc = new TextEncoder();
export const activeKey = 'yanyuan-sync-active-v1';
export const statusKey = 'yanyuan-sync-state-v1';
export type Session = { token: string; key: CryptoKey; mac: CryptoKey; owner: string };
export type Version = { id: number; stamp: number };
type Baseline = { id: number; data: Snapshot };
type Stored = { session: Session; base: Baseline; undo: Snapshot };
let db: Promise<IDBDatabase> | undefined;
function database() {
  return (db ??= new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('yanyuan-private-v1', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('state');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(Error('设备存储不可用，请退出隐私浏览后重试。'));
  }));
}
export async function record<K extends keyof Stored>(
  k: K,
  value?: Stored[K] | null,
): Promise<Stored[K] | undefined> {
  const client = await database();
  return new Promise((resolve, reject) => {
    const tx = client.transaction('state', value === undefined ? 'readonly' : 'readwrite');
    const table = tx.objectStore('state');
    const req = value === undefined ? table.get(k) : value === null ? table.delete(k) : table.put(value, k);
    tx.oncomplete = () => resolve(value === undefined ? req.result : undefined);
    tx.onabort = () => reject(Error('无法保存同步状态，请检查剩余空间。'));
  });
}
export function capture() {
  const data: Snapshot = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k !== progressKey && k !== mathKey && !isPaper(k)) continue;
    const v = JSON.parse(localStorage.getItem(k)!);
    if (isPaper(k) && v?.finished !== true) continue;
    data[k] = v;
  }
  validate(data);
  return data;
}
function apply(before: Snapshot, data: Snapshot) {
  validate(data);
  if (!same(before, capture())) throw Error('学习记录刚刚更新，稍后将重新同步。');
  const changes = new Map<string, string | null>();
  for (const k of new Set([...Object.keys(before), ...Object.keys(data)])) {
    if (same(before[k], data[k])) continue;
    const raw = localStorage.getItem(k);
    if (isPaper(k) && raw !== null && !before[k]) throw Error('有同一份试卷正在作答，请交卷后再同步。');
    changes.set(k, raw);
  }
  try {
    for (const [k] of changes) {
      if (data[k]) localStorage.setItem(k, JSON.stringify(data[k]));
      else localStorage.removeItem(k);
    }
  } catch {
    for (const [k, v] of changes) if (v === null) localStorage.removeItem(k);
    for (const [k, v] of changes) if (v !== null) localStorage.setItem(k, v);
    throw Error('本机空间不足，暂未写入新进度。');
  }
}
export const hex = (b: ArrayBuffer) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, '0')).join('');
const derive = (tag: string, code: string) =>
  crypto.subtle.digest('SHA-256', enc.encode('yanyuan:' + tag + ':1:' + code));
export async function request(
  auth: string,
  path: string,
  method = 'GET',
  body?: ArrayBuffer,
  headers: Record<string, string> = {},
) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), path.startsWith('photos/') || path.startsWith('attachments/') ? 150000 : 30000);
  try {
    const r = await fetch(api + path, {
      method,
      body,
      mode: 'cors',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      signal: ctl.signal,
      headers: {
        Authorization: 'Bearer ' + auth,
        ...(body ? { 'Content-Type': 'application/octet-stream' } : {}),
        ...headers,
      },
    });
    if (!r.ok) {
      if (r.status === 401)
        throw Error(path === 'login' ? '同步码不正确。' : '登录已过期，请退出并重新登录。');
      if (r.status === 409) throw Error('另一台设备刚保存了新版本，请重新同步。');
      if (r.status === 413 || r.status === 507) throw Error('单条记录过大或云端空间不足，请检查备份。');
      throw Error('暂时无法同步，服务返回 ' + r.status + '。');
    }
    return await r.arrayBuffer();
  } catch (e) {
    if (e instanceof TypeError || ctl.signal.aborted) throw Error('暂时连不上服务器，本机记录仍会保留。');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
export const json = <T>(buf: ArrayBuffer) => JSON.parse(new TextDecoder().decode(buf)) as T;
export async function login(raw: string) {
  const code = raw.toLowerCase().replace(/[\s-]/g, '');
  if (!/^[0-9a-f]{32}$/.test(code)) throw Error('请输入 32 位个人同步码，可保留分隔线。');
  if (!crypto.subtle) throw Error('当前环境不支持设备加密。');
  const proof = hex(await derive('login', code));
  const { token } = json<{ token: string }>(await request(proof, 'login', 'POST'));
  const key = await crypto.subtle.importKey('raw', await derive('vault', code), 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ]);
  const mac = await crypto.subtle.importKey(
    'raw',
    await derive('album', code),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const owner = hex(await derive('device', code));
  const old = localStorage.getItem('yanyuan-vault-id');
  if (old && old !== owner) throw Error('当前设备属于另一份学习档案，未合并记录。');
  await record('session', { token, key, mac, owner });
  localStorage.setItem('yanyuan-vault-id', owner);
  localStorage.setItem(activeKey, '1');
}
export async function logout() {
  const auth = await record('session');
  localStorage.removeItem(activeKey);
  localStorage.removeItem(statusKey);
  await record('session', null);
  if (auth) await request(auth.token, 'logout', 'POST');
}
export async function seal(s: Session, label: string, data: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const b = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: enc.encode(label) },
    s.key,
    enc.encode(JSON.stringify(data)),
  );
  const result = new Uint8Array(b.byteLength + 13);
  result[0] = 1;
  result.set(iv, 1);
  result.set(new Uint8Array(b), 13);
  return result.buffer;
}
export async function unseal<T>(s: Session, label: string, buf: ArrayBuffer) {
  try {
    if (new Uint8Array(buf)[0] !== 1) throw Error();
    return json<T>(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: buf.slice(1, 13), additionalData: enc.encode(label) },
        s.key,
        buf.slice(13),
      ),
    );
  } catch {
    throw Error('备份无法解密或校验失败，本机记录未改动。');
  }
}
export async function session() {
  const auth = await record('session');
  if (!auth || !localStorage.getItem(activeKey)) throw Error('请先登录。');
  return auth;
}
export async function versions(s: Session) {
  return json<Version[]>(await request(s.token, 'history'));
}
export async function readVersion(s: Session, id: number) {
  const data = await unseal<Snapshot>(s, 'study', await request(s.token, 'data/' + id));
  validate(data);
  return data;
}
export class ResolveNotes extends Error {
  constructor(
    public list: Conflict[],
    public head: number,
    public before: Snapshot,
  ) {
    super('两台设备改了同一条记录，请选择要保留的内容。');
  }
}
type Choices = { pending: ResolveNotes; picks: Record<string, 'local' | 'remote'> };
export type Restore = { data: Snapshot; before: Snapshot; head: number };
export async function syncNow(resolve?: Choices, restore?: Restore, auto = false) {
  const run = async () => {
    const s = await session();
    const local = capture();
    const base = (await record('base')) ?? { id: 0, data: {} };
    const latest = (await versions(s))[0]?.id ?? 0;
    if (!restore && latest < base.id) throw Error('云端版本回退，请先核对历史备份。');
    const guard = resolve?.pending ?? restore;
    if (guard && (guard.head !== latest || !same(guard.before, local)))
      throw Error('数据已变化，请重新核对后再操作。');
    const remote = !latest ? {} : latest === base.id ? base.data : await readVersion(s, latest);
    // An unfinished retake hides its last submitted paper from capture(). Preserve that
    // remote copy and never replace the in-progress attempt on the device.
    const ready = { ...local };
    const openPapers = new Set<string>();
    for (const k of new Set([...Object.keys(remote), ...Object.keys(base.data)])) {
      if (local[k]) continue;
      if (isPaper(k) && localStorage.getItem(k) !== null) {
        openPapers.add(k);
        if (remote[k]) ready[k] = remote[k];
      } else if (!restore && remote[k]) {
        // A missing storage key is not an explicit request to remove a whole subject.
        ready[k] = remote[k];
      }
    }
    const { result, conflicts } = merge(base.data, ready, remote, resolve?.picks);
    if (!restore && conflicts.length) throw new ResolveNotes(conflicts, latest, local);
    const data = restore?.data ?? result;
    validate(data);
    const device = { ...data };
    for (const k of Object.keys(device)) {
      if (openPapers.has(k) || (isPaper(k) && !local[k] && localStorage.getItem(k) !== null))
        delete device[k];
    }
    const changed = !same(local, device);
    if (changed && auto && !document.getElementById('year-desk')) throw Error('云端有更新，回到首页同步。');
    if (changed && auto && editing()) throw Error('本页正在编辑，稍后同步。');
    if (!same(local, capture())) throw Error('本机有新修改，稍后再同步。');
    if (changed && Object.keys(local).length) await record('undo', local);
    let id = latest;
    if (!same(remote, data)) {
      if(data[progressKey]?.notes){
        const {uploadImages}=await import('./note-images');
        await uploadImages(s,data[progressKey].notes,remote[progressKey]?.notes);
      }
      const packet = await seal(s, 'study', data);
      if (!same(local, capture())) throw Error('正在编辑，稍后重试。');
      id = json<{ id: number }>(await request(s.token, 'data/' + latest, 'POST', packet)).id;
    }
    if (!localStorage.getItem(activeKey)) throw Error('已退出同步。');
    if (changed) {
      if (auto && editing()) throw Error('完成编辑后再同步。');
      apply(local, device);
    }
    await record('base', { id, data });
    const state = { id, at: Date.now() };
    localStorage.setItem(statusKey, JSON.stringify(state));
    return { changed, id };
  };
  return navigator.locks ? navigator.locks.request('yanyuan-sync', run) : run();
}
export function editing() {
  return !!document.activeElement?.matches('input,textarea,select,[contenteditable]');
}
