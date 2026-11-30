import {getStore} from '@netlify/blobs';
import webpush from 'web-push';
export const origin = 'https://johnkiller197911-commits.github.io';
export const store = () => getStore({name:'rest-notifications',consistency:'strong'});
export const validToken = value => typeof value === 'string' && /^[a-f0-9-]{36}$/i.test(value);
export const reply = (data,status=200) => Response.json(data,{status,headers:{'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store'}});
export async function keys() {
  const db = store();
  const existing = await db.get('vapid',{type:'json'});
  if (existing) return existing;
  await db.setJSON('vapid',webpush.generateVAPIDKeys(),{onlyIfNew:true});
  return db.get('vapid',{type:'json'});
}
export function validSchedule(input) {
  const sub = input?.subscription;
  if (!validToken(input?.token) || !Number.isFinite(input.due) ||
      input.due < Date.now()-10000 || input.due > Date.now()+31000) return false;
  if (!sub || !/^[\w-]{87}$/.test(sub.keys?.p256dh || '') || !/^[\w-]{22}$/.test(sub.keys?.auth || '')) return false;
  try {
    const u = new URL(sub.endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && !u.password &&
      u.hostname === 'fcm.googleapis.com' && /^\/(fcm\/send|wp)\/[\w:-]+$/.test(u.pathname) && !u.search && !u.hash;
  } catch { return false; }
}
