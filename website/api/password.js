// POST /api/password { email, password }
//
// Sets a new password for the account with that email, with no email
// confirmation step. The change_password page uses this when the visitor is not
// signed in, so "forgot password" works without SMTP.
//
// SECURITY NOTE: this endpoint trusts knowledge of the email address alone. In
// effect anyone who knows a registered address can take over that account. It
// exists because the site owner chose that trade-off; do not expose it on a
// site where accounts guard anything valuable. Rate limiting is the only brake.

import { EMAIL, allowed, body, failed, ready, refuse, send } from './_lib.js';

const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const admin = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}` });

// GoTrue has no "find by email" admin call, so walk the user pages. The
// magazine has far fewer accounts than one page holds.
async function findUser(email) {
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(`${BASE}/auth/v1/admin/users?page=${page}&per_page=200`, { headers: admin() });
    if (!res.ok) throw new Error(`Auth list ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const users = data.users || [];
    const hit = users.find((u) => String(u.email || '').toLowerCase() === email);
    if (hit) return hit;
    if (users.length < 200) return null;
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  if (!ready()) return refuse(res, 503, 'err.server', 'Storage is not connected.');
  try {
    if (!(await allowed(req, 'password', 5))) {
      return refuse(res, 429, 'cp.err.rate', 'Too many attempts. Wait a few minutes.');
    }
    const b = body(req);
    const email = String(b.email ?? '').trim().toLowerCase();
    const password = String(b.password ?? '');
    if (!EMAIL.test(email)) return refuse(res, 400, 'cp.err.email', 'Email address not valid.');
    if (password.length < 8 || password.length > 72) {
      return refuse(res, 400, 'cp.err.short', 'The password needs 8 to 72 characters.');
    }
    const user = await findUser(email);
    if (!user) return refuse(res, 404, 'cp.err.noaccount', 'No account uses that email address.');
    const upd = await fetch(`${BASE}/auth/v1/admin/users/${user.id}`, {
      method: 'PUT',
      headers: { ...admin(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!upd.ok) {
      const text = await upd.text();
      if (/same|different from the old/i.test(text)) {
        return refuse(res, 400, 'cp.err.same', 'The new password must be different from the old one.');
      }
      throw new Error(`Auth update ${upd.status}: ${text.slice(0, 300)}`);
    }
    return send(res, 200, { changed: true });
  } catch (err) {
    return failed(res, err);
  }
}
