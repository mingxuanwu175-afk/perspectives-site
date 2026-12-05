// POST /api/recruitment
//
// Join Us form + the "Join applications" tab in manage.html. Data lives in a
// private Supabase Storage bucket ("recruitment") as small JSON documents:
//
//   positions.json                         { positions: [...], updated_at }
//   applications/<uuid>.json               { id, created_at, ...answers }
//
// No database table is needed, so the feature works as soon as it is deployed
// with the same SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY as the rest of api/.
// Every read and write here uses the service key; the bucket stays private.
//
// Public:
//   GET  ?resource=positions               -> { positions }
//   POST { action: 'apply', name, email, contact, position_id,
//          intro, reason, consent, locale } -> { ok, id }
//
// Editors and admins (Supabase access token in Authorization):
//   GET  ?resource=applications            -> { applications }
//   POST { action: 'save-positions', positions }
//   POST { action: 'set-status', id, status }
//   POST { action: 'delete-application', id }

import crypto from 'node:crypto';
import {
  EMAIL, body, clean, clientIp, allowed, db, failed, ready, refuse, send, userOf,
} from './_lib.js';

const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const BUCKET = 'recruitment';
const MAX_POSITIONS = 24;
const MAX_APPLICATIONS = 200;
const STATUSES = ['new', 'reviewed', 'shortlisted', 'declined'];

export const DEFAULT_POSITIONS = [
  { id: 'editorial', title: 'Editorial', title_zh: '文字编辑', open: true },
  { id: 'design', title: 'Design', title_zh: '视觉设计', open: true },
  { id: 'social', title: 'Social media', title_zh: '社交媒体', open: true },
  { id: 'photo', title: 'Photo & video', title_zh: '摄影与影像', open: true },
];

const auth = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}` });

function storageUrl(path) {
  return `${BASE}/storage/v1/object/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

let bucketReady;
function ensureBucket() {
  if (bucketReady) return bucketReady;
  bucketReady = (async () => {
    const head = await fetch(`${BASE}/storage/v1/bucket/${BUCKET}`, { headers: auth() });
    if (head.ok) return;
    const made = await fetch(`${BASE}/storage/v1/bucket`, {
      method: 'POST',
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }),
    });
    if (!made.ok && made.status !== 400 && made.status !== 409) {
      throw new Error(`Storage bucket ${made.status}: ${(await made.text()).slice(0, 200)}`);
    }
  })();
  return bucketReady;
}

async function getJson(path) {
  await ensureBucket();
  const res = await fetch(storageUrl(path), { headers: auth() });
  if (res.status === 404) return null;
  const text = await res.text();
  // Supabase Storage answers a missing file with HTTP 400 and a body such as
  // {"statusCode":"404","error":"not_found","code":"NoSuchKey"}: treat it as
  // "not saved yet" (first visit, before anyone saves the positions).
  if (res.status === 400 && /not_found|NoSuchKey|"404"/.test(text)) return null;
  if (!res.ok) throw new Error(`Storage ${res.status}: ${text.slice(0, 200)}`);
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

async function putJson(path, value) {
  await ensureBucket();
  const res = await fetch(storageUrl(path), {
    method: 'POST',
    headers: { ...auth(), 'Content-Type': 'application/json', 'x-upsert': 'true' },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error(`Storage ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

async function listApplicationFiles() {
  await ensureBucket();
  const res = await fetch(`${BASE}/storage/v1/object/list/${BUCKET}`, {
    method: 'POST',
    headers: { ...auth(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prefix: 'applications/',
      limit: MAX_APPLICATIONS,
      offset: 0,
      sortBy: { column: 'created_at', order: 'desc' },
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Storage ${res.status}: ${text.slice(0, 200)}`);
  const rows = text ? JSON.parse(text) : [];
  return rows.filter((row) => row && typeof row.name === 'string' && row.name.endsWith('.json'));
}

async function readPositions() {
  const doc = await getJson('positions.json');
  const list = doc && Array.isArray(doc.positions) ? doc.positions : null;
  return list ? checkPositions(list) : DEFAULT_POSITIONS.map((p) => ({ ...p }));
}

function checkPositions(list) {
  return list
    .filter((p) => p && (p.title || p.title_zh))
    .map((p, i) => ({
      id: String(p.id || `role-${i + 1}`),
      title: clean(p.title, 80),
      title_zh: clean(p.title_zh, 80),
      open: p.open !== false,
    }))
    .sort((a, b) => list.findIndex((x) => x.id === a.id) - list.findIndex((x) => x.id === b.id));
}

function cleanPositions(input) {
  if (!Array.isArray(input)) return null;
  if (input.length > MAX_POSITIONS) return null;
  const used = new Set();
  const out = [];
  input.forEach((p, i) => {
    if (!p || typeof p !== 'object') return;
    const title = clean(p.title, 80);
    const titleZh = clean(p.title_zh, 80);
    if (!title && !titleZh) return;
    let id = String(p.id || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
    if (!id || used.has(id)) {
      const base = (title || titleZh).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
      id = base || `role-${i + 1}`;
      while (used.has(id)) id = `${base || 'role'}-${Math.random().toString(36).slice(2, 6)}`;
    }
    used.add(id);
    out.push({ id, title, title_zh: titleZh, open: p.open !== false });
  });
  return out;
}

function charLength(value) {
  return Array.from(String(value || '')).length;
}

function wordLength(value) {
  const words = String(value || '').trim().match(/\S+/g);
  return words ? words.length : 0;
}

function positionFor(positions, id) {
  return positions.find((p) => p.id === id && p.open);
}

function staffProfile(role) {
  return role === 'admin' || role === 'editor';
}

async function staff(req) {
  const user = await userOf(req);
  if (!user) return null;
  const rows = await db(`profiles?select=role&id=eq.${user.id}`);
  const role = rows && rows[0] && rows[0].role;
  return staffProfile(role) ? { user, role } : null;
}

async function apply(req, res, b) {
  const limited = await allowed(req, 'join', 6).catch(() => true);
  if (!limited) return refuse(res, 429, 'join.err.rate', 'Too many applications from this connection. Try again later.');

  const name = clean(b.name, 80);
  const email = clean(b.email, 120).toLowerCase();
  const contact = clean(b.contact, 200);
  const positionId = clean(b.position_id, 40);
  const locale = ['en', 'zh', 'ja', 'ko'].includes(b.locale) ? b.locale : 'en';
  const introRaw = String(b.intro == null ? '' : b.intro).replace(/\r\n?/g, '\n').trim();
  const reasonRaw = String(b.reason == null ? '' : b.reason).replace(/\r\n?/g, '\n').trim();
  const maxChars = locale === 'en' ? 12000 : 4000;
  const intro = Array.from(introRaw).slice(0, maxChars).join('');
  const reason = Array.from(reasonRaw).slice(0, maxChars).join('');

  if (!name) return refuse(res, 400, 'join.err.name', 'Tell us what to call you.');
  if (!EMAIL.test(email)) return refuse(res, 400, 'join.err.email', 'That email address does not look right.');
  if (!positionId) return refuse(res, 400, 'join.err.position', 'Choose a position.');
  const introTooLong = locale === 'en'
    ? wordLength(introRaw) > 1000 || charLength(introRaw) > 12000
    : charLength(introRaw) > 1000;
  const reasonTooLong = locale === 'en'
    ? wordLength(reasonRaw) > 1000 || charLength(reasonRaw) > 12000
    : charLength(reasonRaw) > 1000;

  if (!intro) return refuse(res, 400, 'join.err.intro', 'Introduce yourself.');
  if (introTooLong) return refuse(res, 400, 'join.err.introLong', locale === 'en' ? 'The introduction is over 1,000 words.' : 'The introduction is over 1,000 characters.');
  if (!reason) return refuse(res, 400, 'join.err.reason', 'Tell us why you would like to join.');
  if (reasonTooLong) return refuse(res, 400, 'join.err.reasonLong', locale === 'en' ? 'The reason is over 1,000 words.' : 'The reason is over 1,000 characters.');
  if (b.consent !== true) return refuse(res, 400, 'join.err.consent', 'Please accept the privacy promise.');

  const positions = await readPositions();
  const pos = positionFor(positions, positionId);
  if (!pos) return refuse(res, 400, 'join.err.position', 'That position is not open any more.');

  const id = crypto.randomUUID();
  const row = {
    id,
    created_at: new Date().toISOString(),
    status: 'new',
    name,
    email,
    contact,
    position_id: pos.id,
    position: { title: pos.title, title_zh: pos.title_zh },
    intro,
    reason,
    consent: true,
    locale,
    ip: clientIp(req),
  };
  await putJson(`applications/${id}.json`, row);
  return send(res, 200, { ok: true, id });
}

async function listApplications(req, res) {
  const user = await staff(req);
  if (!user) return refuse(res, 401, 'join.err.auth', 'Sign in as an editor to read applications.');
  const files = await listApplicationFiles();
  const rows = await Promise.all(files.map((file) => getJson(`applications/${file.name}`).catch(() => null)));
  const applications = rows.filter(Boolean).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  return send(res, 200, { applications });
}

async function savePositions(req, res, b) {
  const user = await staff(req);
  if (!user) return refuse(res, 401, 'join.err.auth', 'Sign in as an editor to change positions.');
  const positions = cleanPositions(b.positions);
  if (!positions) return refuse(res, 400, 'join.err.positions', 'Those positions could not be saved.');
  await putJson('positions.json', { positions, updated_at: new Date().toISOString(), updated_by: user.user.email || '' });
  return send(res, 200, { positions });
}

async function setStatus(req, res, b) {
  const user = await staff(req);
  if (!user) return refuse(res, 401, 'join.err.auth', 'Sign in as an editor to change applications.');
  const id = String(b.id || '');
  const status = String(b.status || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return refuse(res, 400, 'join.err.application', 'Unknown application.');
  if (!STATUSES.includes(status)) return refuse(res, 400, 'join.err.status', 'Unknown status.');
  const row = await getJson(`applications/${id}.json`);
  if (!row) return refuse(res, 404, 'join.err.application', 'Unknown application.');
  row.status = status;
  row.reviewed_at = new Date().toISOString();
  row.reviewed_by = user.user.email || '';
  await putJson(`applications/${id}.json`, row);
  return send(res, 200, { application: row });
}

async function deleteApplication(req, res, b) {
  const user = await staff(req);
  if (!user) return refuse(res, 401, 'join.err.auth', 'Sign in as an editor to remove applications.');
  const id = String(b.id || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return refuse(res, 400, 'join.err.application', 'Unknown application.');
  await ensureBucket();
  const res2 = await fetch(`${BASE}/storage/v1/object/${BUCKET}`, {
    method: 'DELETE',
    headers: { ...auth(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: [`applications/${id}.json`] }),
  });
  if (!res2.ok && res2.status !== 404) throw new Error(`Storage ${res2.status}`);
  return send(res, 200, { ok: true });
}

export default async function handler(req, res) {
  if (!ready()) return refuse(res, 503, 'join.err.setup', 'Recruitment storage is not connected.');
  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const resource = url.searchParams.get('resource');
      if (resource === 'positions') return send(res, 200, { positions: await readPositions() });
      if (resource === 'applications') return await listApplications(req, res);
      return refuse(res, 400, 'join.err.request', 'Unknown request.');
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
    const b = body(req);
    if (b.action === 'apply') return await apply(req, res, b);
    if (b.action === 'save-positions') return await savePositions(req, res, b);
    if (b.action === 'set-status') return await setStatus(req, res, b);
    if (b.action === 'delete-application') return await deleteApplication(req, res, b);
    return refuse(res, 400, 'join.err.request', 'Unknown request.');
  } catch (err) {
    return failed(res, err);
  }
}
