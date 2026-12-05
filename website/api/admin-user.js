// POST /api/admin-user  { action: 'delete', user_id }
//
// Removes a member's account from Supabase Auth and, if it is still there, the
// matching profiles row. The service key never reaches the browser.
//
// Caller must be a signed-in admin; admins cannot remove themselves and the
// last admin cannot be removed (promote someone else first).

import { body, db, failed, ready, refuse, send, userOf, UUID } from './_lib.js';

const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const authHeaders = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}` });

async function caller(req) {
  const user = await userOf(req);
  if (!user) return { error: [401, 'mg.err.auth', 'Sign in again to remove an account.'] };
  const rows = await db(`profiles?select=role&id=eq.${user.id}`);
  if (!rows || !rows[0] || rows[0].role !== 'admin') {
    return { error: [403, 'mg.err.forbidden', 'Only admins can remove accounts.'] };
  }
  return { user };
}

export default async function handler(req, res) {
  if (!ready()) return refuse(res, 503, 'mg.err.setup', 'Account removal is not set up on this server yet.');
  if (req.method !== 'POST') return refuse(res, 405, 'mg.err.method', 'Use POST.');

  try {
    const who = await caller(req);
    if (who.error) return refuse(res, ...who.error);

    const b = body(req);
    if (b.action !== 'delete') return refuse(res, 400, 'mg.err.action', 'Unknown action.');

    const id = String(b.user_id || '');
    if (!UUID.test(id)) return refuse(res, 400, 'mg.err.input', 'That account id is not valid.');
    if (id === who.user.id) return refuse(res, 400, 'mg.err.self', 'You cannot remove your own account.');

    const target = await db(`profiles?select=id,email,role&id=eq.${id}`);
    if (!target || !target[0]) return refuse(res, 404, 'mg.err.notFound', 'That account no longer exists.');

    if (target[0].role === 'admin') {
      const admins = await db('profiles?select=id&role=eq.admin');
      if (!admins || admins.length <= 1) {
        return refuse(res, 409, 'mg.err.lastAdmin', 'This is the last admin account. Promote another admin first.');
      }
    }

    const del = await fetch(`${BASE}/auth/v1/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!del.ok && del.status !== 404) {
      console.error(`Auth delete ${del.status}: ${(await del.text()).slice(0, 300)}`);
      return refuse(res, 502, 'mg.err.removeFailed', 'The account could not be removed. Please try again.');
    }

    // profiles normally cascades from auth.users; clean up only if it survived.
    // If a foreign key blocks that cleanup, the login is still gone: report
    // success and leave the row for a retry rather than failing the request.
    try {
      const left = await db(`profiles?select=id&id=eq.${id}`);
      if (left && left[0]) await db(`profiles?id=eq.${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(`Profile cleanup for ${id} failed:`, err);
    }

    return send(res, 200, { ok: true });
  } catch (err) {
    return failed(res, err);
  }
}
