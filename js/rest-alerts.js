const restPushBase = 'https://killa-fitness-rest-alerts.netlify.app/.netlify/functions/';
let alertWorker;
let awayToken;
let pushSubscription;
let lastRemindedDeadline;
const restAlertsSupported = 'Notification' in window && 'serviceWorker' in navigator;
if (restAlertsSupported) {
  navigator.serviceWorker.ready.then(async registration => {
    alertWorker = registration.active;
    if (state.settings.restAlerts) {
      pushSubscription = await registration.pushManager?.getSubscription();
      if (!pushSubscription) connectRestPush(registration).catch(() => {});
    }
  });
}

async function connectRestPush(registration) {
  if (!registration.pushManager || Notification.permission !== 'granted') return;
  const response = await fetch(restPushBase + 'rest-key', {signal: AbortSignal.timeout(5000)});
  if (!response.ok) return;
  const {publicKey} = await response.json();
  pushSubscription = await registration.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:publicKey});
}

function restAlertControl() {
  if (!restAlertsSupported) return '';
  const enabled = Notification.permission === 'granted' && state.settings.restAlerts;
  return btn(enabled ? 'Turn off rest alerts' : 'Enable rest alerts', 'toggleRestAlerts()', 'quiet');
}

async function toggleRestAlerts() {
  if (state.settings.restAlerts && Notification.permission === 'granted') {
    state.settings.restAlerts = false;
    cancelRestAlert();
  } else {
    if (await Notification.requestPermission() !== 'granted') {
      alert('To receive rest alerts, allow notifications for Killa Fitness in your browser or phone settings.');
      return;
    }
    state.settings.restAlerts = true;
    navigator.serviceWorker.ready.then(registration => connectRestPush(registration)).catch(() => {});
  }
  save();
  render();
}

function restWorkerMessage(message) {
  (navigator.serviceWorker?.controller || alertWorker)?.postMessage(message);
}

function cancelRestAlert() {
  if (!awayToken) return;
  restWorkerMessage({type:'REST_CANCEL', token:awayToken});
  awayToken = null;
}

function scheduleRestAlert() {
  if (!document.hidden || awayToken || !state.settings.restAlerts || !deadline ||
      deadline === lastRemindedDeadline || !state.draft || Notification.permission !== 'granted') return;
  const exercise = state.draft.ex[index];
  if (!exercise) return;
  awayToken = crypto.randomUUID();
  const now = Date.now();
  restWorkerMessage({
    type:'REST_AWAY', token:awayToken, due:Math.min(now + 30000, deadline), deadline,
    title:muscle(exercise.name) + ' day',
    next:exercise.name + ' · Set ' + (exercise.logged.length + 1),
    endTime:new Date(deadline).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}),
    subscription:pushSubscription?.toJSON()
  });
}
if (restAlertsSupported) {
  document.addEventListener('visibilitychange', () => document.hidden ? scheduleRestAlert() : cancelRestAlert());
  window.addEventListener('pageshow', cancelRestAlert);
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type === 'REST_SHOWN') lastRemindedDeadline = event.data.deadline;
    if (event.data?.type === 'RESUME_REST_WORKOUT' && state.draft) go('active');
  });
}

if (route === "active") render();
