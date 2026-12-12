import { activeKey, statusKey, syncNow, editing, ResolveNotes, capture } from './sync-store';
const link = document.getElementById('sync-summary');
let running = false;
let last = '';
let lastCheck = 0;
let lastError = 0;
function show(text: string) {
  if (link) link.textContent = text;
}
async function refresh(force = false) {
  if (running || document.hidden || editing() || !localStorage.getItem(activeKey)) return;
  if (!navigator.onLine) {
    show('当前离线 · 记录保留在本机');
    return;
  }
  try {
    const data = JSON.stringify(capture());
    if (!force && (Date.now() - lastError < 45000 || (last === data && Date.now() - lastCheck < 120000)))
      return;
    running = true;
    show('正在核对学习记录…');
    const { changed, id } = await syncNow(undefined, undefined, true);
    last = JSON.stringify(capture());
    lastCheck = Date.now();
    show(id ? '已同步 · 版本 ' + id : '同步已开启');
    if (changed && !editing()) location.reload();
  } catch (e) {
    lastError = Date.now();
    const text =
      e instanceof ResolveNotes
        ? '两端有不同修改，点此处理'
        : e instanceof Error
          ? e.message
          : '同步暂停，检查连接';
    show(text);
    localStorage.setItem(statusKey, JSON.stringify({ error: text }));
  } finally {
    running = false;
  }
}
if (!document.getElementById('sync-panel')) {
  window.addEventListener('online', () => refresh(true));
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh(true);
  });
  window.setInterval(() => refresh(), 12000);
  refresh(true);
}
