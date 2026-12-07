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
  const test = req.query.test === '1';
  const r = test ? await rpc('push_all', { p_secret: process.env.PUSH_SECRET }) : await rpc('push_due', { p_secret: process.env.PUSH_SECRET, p_hour: hour, p_day: day });
  if (!r.ok) return res.status(500).json({ error: await r.text() });
  const subs = await r.json();
  const payload = JSON.stringify(test ? { title: 'Drivo', body: 'Notification de test : les rappels fonctionnent sur ton téléphone.', url: './?source=app#accueil' } : { title: 'Drivo', body: '2 minutes, 5 questions : ta révision express t’attend.', url: './?source=app#express' });
  let sent = 0, gone = 0;
  await Promise.all(subs.map(async s => {
    try { await webpush.sendNotification(s.sub, payload, { TTL: 4 * 3600, urgency: 'normal' }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone++; await rpc('push_delete', { p_endpoint: s.endpoint }); } }
  }));
  // à 18 h : veille de l'examen et lendemain (note ton résultat)
  const extra = { veille: 0, lendemain: 0 };
  if (hour === 18 && !test) {
    const msgs = {
      veille: { title: 'Drivo', body: 'Examen demain : relis tes points faibles et dors bien. Bonne chance !', url: './?source=app#faibles' },
      lendemain: { title: 'Drivo', body: 'Alors, ce code ? Note ton résultat dans l’appli.', url: './?source=app#resultat' }
    };
    for (const kind of ['veille', 'lendemain']) {
      const rr = await rpc('push_exam_due', { p_secret: process.env.PUSH_SECRET, p_day: day, p_kind: kind });
      if (!rr.ok) continue;
      const list = await rr.json();
      await Promise.all(list.map(async s => { try { await webpush.sendNotification(s.sub, JSON.stringify(msgs[kind]), { TTL: 6 * 3600 }); extra[kind]++; } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await rpc('push_delete', { p_endpoint: s.endpoint }); } }));
    }
  }
  res.status(200).json({ test, hour, day, total: subs.length, sent, gone, extra });
}
