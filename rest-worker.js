const restTag = 'killa-rest-alert';
const restStateCache = 'killa-rest-notification-state';
const restKey = new URL('rest-alert-state', self.registration.scope).href;
const restBackend = 'https://killa-fitness-rest-alerts.netlify.app/.netlify/functions/';
let restWrites = Promise.resolve();
function serialRest(operation) {
  const result = restWrites.then(operation);
  restWrites = result.catch(() => {});
  return result;
}
async function readRest(cache) {
  const response = await cache.match(restKey);
  return response ? response.json() : null;
}
async function showRest(token) {
  const cache = await caches.open(restStateCache);
  const rest = await readRest(cache);
  if (!rest || rest.token !== token || Date.now() < rest.due || Date.now() > rest.deadline + 60000) return;
  const windows = await self.clients.matchAll({type:'window'});
  if (windows.some(w => w.visibilityState === 'visible')) return;
  const ended = Date.now() >= rest.deadline;
  await self.registration.showNotification(rest.title + (ended ? ' · Rest complete' : ' · Resting'), {
    body:(ended ? 'Rest complete.' : 'Rest ends at ' + rest.endTime + '.') + '\nUp next: ' + rest.next,
    tag:restTag, icon:new URL('icons/icon-192.png', self.registration.scope).href,
    actions:[{action:'resume', title:'Resume workout'}], data:{token}, vibrate:[120,80,120]
  });
  await cache.delete(restKey);
  for (const client of windows) client.postMessage({type:'REST_SHOWN',deadline:rest.deadline});
}
function restPost(path, payload) {
  return fetch(restBackend + path, {method:'POST',body:JSON.stringify(payload),signal:AbortSignal.timeout(5000)}).catch(() => null);
}
self.addEventListener('message', event => {
  const m = event.data;
  if (!m || !['REST_AWAY','REST_CANCEL'].includes(m.type)) return;
  if (m.type === 'REST_CANCEL') {
    event.waitUntil(serialRest(async () => {
      const cache = await caches.open(restStateCache);
      const rest = await readRest(cache);
      if (rest?.token === m.token) await cache.delete(restKey);
      for (const n of await self.registration.getNotifications({tag:restTag})) {
        if (n.data?.token === m.token) n.close();
      }
      return rest?.remote && rest.token === m.token;
    }).then(remote => remote && restPost('rest-cancel',{token:m.token})));
    return;
  }
  const {subscription,type,...rest} = m;
  rest.remote = Boolean(subscription);
  const saved = serialRest(async () => {
    const cache = await caches.open(restStateCache);
    await cache.put(restKey,new Response(JSON.stringify(rest)));
  });
  event.waitUntil(saved.then(async () => {
    if (subscription) {
      const result = await restPost('rest-schedule',{token:rest.token,due:rest.due,subscription});
      if (result?.ok) return;
    }
    await new Promise(resolve => setTimeout(resolve, Math.max(0,rest.due-Date.now())));
    await serialRest(() => showRest(rest.token));
  }));
});
self.addEventListener('push', event => {
  if (event.data) event.waitUntil(serialRest(() => showRest(event.data.json().token)));
});
self.addEventListener('notificationclick', event => {
  if (event.notification.tag !== restTag) return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window'});
    const app = windows.find(w => w.url.startsWith(self.registration.scope));
    if (app) { await app.focus(); app.postMessage({type:'RESUME_REST_WORKOUT'}); }
    else await self.clients.openWindow(new URL('./#active',self.registration.scope).href);
  })());
});
