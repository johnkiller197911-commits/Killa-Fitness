import webpush from 'web-push';
import {keys,store,validSchedule,origin} from '../lib/rest.mjs';
export default async request => {
  const job = await request.json().catch(() => null);
  if (!validSchedule(job)) return;
  const {publicKey,privateKey} = await keys();
  await new Promise(resolve => setTimeout(resolve,Math.max(0,job.due-Date.now())));
  const db = store(), cancelKey = 'cancel/'+job.token;
  try {
    if (!(await db.get(cancelKey)) && Date.now()-job.due < 60000) {
      await webpush.sendNotification(job.subscription,JSON.stringify({token:job.token}),{
        TTL:30,urgency:'high',vapidDetails:{subject:origin,publicKey,privateKey}
      });
    }
  } finally { await db.delete(cancelKey); }
};
export const config = {rateLimit:{windowLimit:40,windowSize:60,aggregateBy:['ip']}};
