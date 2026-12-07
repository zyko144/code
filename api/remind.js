// Envoi des rappels de révision (déclenché par les crons Vercel, voir vercel.json)
import webpush from 'web-push';

const SB_URL = 'https://mumzklxcyeycpzzlngdr.supabase.co';
const SB_KEY = 'sb_publishable_E3w7N8UBycPZd9wVSIOnBQ_CRhq29P4';

const rpc = (fn, body) => fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
  method: 'POST',
  headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

export default async function handler(req, res) {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  const hour = Math.max(0, Math.min(23, parseInt(req.query.h, 10) || 18));
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
  webpush.setVapidDetails('mailto:contact@drivo.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const r = await rpc('push_due', { p_secret: process.env.PUSH_SECRET, p_hour: hour, p_day: day });
  if (!r.ok) return res.status(500).json({ error: await r.text() });
  const subs = await r.json();
  const payload = JSON.stringify({ title: 'Drivo', body: 'Ta révision du jour t’attend : quelques minutes suffisent pour garder le rythme.', url: './#revision' });
  let sent = 0, gone = 0;
  await Promise.all(subs.map(async s => {
    try { await webpush.sendNotification(s.sub, payload, { TTL: 4 * 3600, urgency: 'normal' }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone++; await rpc('push_delete', { p_endpoint: s.endpoint }); } }
  }));
  res.status(200).json({ hour, day, total: subs.length, sent, gone });
}
