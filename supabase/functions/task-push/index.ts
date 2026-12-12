// Sends reminder alerts for the Tasks app.
// Called every minute by the database scheduler ({run:"due"} + secret header),
// and by the signed-in app ({action:"key"} to get the public key, {action:"test"} to send a test alert).
import { makeVapidKeys, sendPush } from './webpush.js';

const URL_ = Deno.env.get('SUPABASE_URL')!;
function secretKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); return k.default || Object.values(k)[0] as string; } catch { return ''; }
}
const KEY = secretKey();
const SUBJECT = 'https://melrvalentini.github.io/mrv-tasks/';
const APP_URL = 'https://melrvalentini.github.io/mrv-tasks/';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

function h(extra: Record<string, string> = {}) {
  const o: Record<string, string> = { apikey: KEY, 'Content-Type': 'application/json', ...extra };
  if (KEY.startsWith('eyJ')) o.Authorization = 'Bearer ' + KEY;
  return o;
}
async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { ...h(), ...(init.headers as Record<string, string> || {}) } });
  if (!r.ok) throw new Error(`db ${path.split('?')[0]} ${r.status} ${(await r.text()).slice(0, 200)}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const rpc = (fn: string, args: unknown = {}) => db(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });

async function keys() {
  const rows = await db('task_push_keys?id=eq.1&select=public_key,private_jwk');
  if (rows.length) return rows[0];
  const k = await makeVapidKeys();
  await db('task_push_keys?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify({ id: 1, ...k }) });
  return (await db('task_push_keys?id=eq.1&select=public_key,private_jwk'))[0];
}

async function sendTo(owner: string, payload: Record<string, unknown>) {
  const k = await keys();
  const subs = await db(`task_push_subs?owner_id=eq.${owner}&select=id,endpoint,p256dh,auth`);
  let sent = 0; const errors: string[] = [];
  for (const s of subs) {
    try {
      const r = await sendPush(s, payload, k, SUBJECT);
      if (r.status >= 200 && r.status < 300) { sent++; await db(`task_push_subs?id=eq.${s.id}`, { method: 'PATCH', body: JSON.stringify({ last_ok: new Date().toISOString() }) }); }
      else if (r.status === 404 || r.status === 410) { await db(`task_push_subs?id=eq.${s.id}`, { method: 'DELETE' }); errors.push('expired device removed'); }
      else errors.push(`${r.status} ${r.text}`);
    } catch (e) { errors.push(String(e).slice(0, 200)); }
  }
  return { devices: subs.length, sent, errors };
}

async function userId(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, Authorization: auth } });
  if (!r.ok) return null;
  return (await r.json()).id as string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty */ }
  try {
    const cron = req.headers.get('x-cron-secret');
    if (body.run === 'due' && cron) {
      if (!(await rpc('task_push_check', { secret: cron }))) return json({ error: 'forbidden' }, 403);
      const due = await rpc('task_push_claim');
      const out = [];
      for (const d of due) {
        out.push(await sendTo(d.owner_id, { title: d.title, body: d.space ? `Reminder · ${d.space}` : 'Reminder', tag: d.item_id, url: APP_URL }));
      }
      return json({ due: due.length, out });
    }
    const uid = await userId(req);
    if (!uid) return json({ error: 'sign in' }, 401);
    if (body.action === 'key') return json({ public_key: (await keys()).public_key });
    if (body.action === 'test') return json(await sendTo(uid, { title: 'Tasks', body: 'Alerts work on this device.', tag: 'test', url: APP_URL }));
    return json({ error: 'unknown action' }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: 'server' }, 500);
  }
});
