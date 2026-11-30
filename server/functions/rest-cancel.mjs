import {origin,reply,store,validToken} from '../lib/rest.mjs';
export default async request => {
  if (request.method !== 'POST' || request.headers.get('Origin') !== origin) return reply({},403);
  const data = await request.json().catch(() => null);
  if (!validToken(data?.token)) return reply({},400);
  await store().set('cancel/'+data.token,'1');
  return reply({});
};
export const config = {rateLimit:{windowLimit:30,windowSize:60,aggregateBy:['ip']}};
