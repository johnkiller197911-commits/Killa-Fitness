import {origin,reply,validSchedule} from '../lib/rest.mjs';
export default async request => {
  if (request.method !== 'POST' || request.headers.get('Origin') !== origin) return reply({},403);
  const data = await request.json().catch(() => null);
  if (!validSchedule(data)) return reply({},400);
  const job = new URL('/.netlify/functions/rest-send-background',request.url);
  const result = await fetch(job,{method:'POST',body:JSON.stringify(data)});
  return reply({scheduled:result.status === 202},result.status === 202 ? 200 : 503);
};
export const config = {rateLimit:{windowLimit:30,windowSize:60,aggregateBy:['ip']}};
