// Count public study views and fixed actions. No answers, grades, notes,
// searches, URL parameters, cookies, local identifiers or offline queue.
(() => {
  const hostname = 'math.hwj123hwj.asia';
  const website = '49862c10-c36c-4f8f-a0de-4466f3a09fca';
  function excluded() {
    try {
      return (document.cookie || '').split(';').some(part => part.trim() === '__Secure-hwj_stats_off=1');
    } catch { return true; }
  }
  if (location.hostname !== hostname || excluded() || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const url = document.currentScript?.dataset.page;
  if (!url) return;
  let disabled = false;
  async function send(name, topic) {
    if (excluded()) disabled = true; // A setting changed in a different tab.
    if (disabled || navigator.onLine === false) return;
    try {
      const payload = {hostname, website, url, title:document.title, language:navigator.language};
      if (name) payload.name = name;
      if (Number.isInteger(topic) && topic >= 0 && topic < 100) payload.data = {topic:topic + 1};
      const response = await fetch('https://stats.hwj123hwj.asia/api/send', {
        method:'POST', keepalive:true, credentials:'omit', referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json','x-umami-website-id':website,'x-umami-hostname':hostname},
        body:JSON.stringify({type:'event', payload})
      });
      if (response.ok && (await response.json()).disabled) disabled = true;
    } catch { /* Offline study and saved progress are independent of metrics. */ }
  }
  send();
  for (const action of ['lesson-open','practice-start','practice-finish','exam-start','exam-finish']) {
    document.addEventListener('study:' + action, event => send(action, event.detail));
  }
})();
