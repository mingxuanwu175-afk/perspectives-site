// The editors' address, given only to a browser that has done a small piece of work.
// GET  /api/mail                 -> { t, salt, sig, bits }
// POST /api/mail { t, salt, sig, x } -> { mail }   when sha256(`${t}.${salt}.${x}`) starts with `bits` zero bits
// Nothing outside this site is loaded, so it also works where other checking services do not.

import crypto from 'node:crypto';
import { allowed, body, failed, ready, refuse, sameSecret, send } from './_lib.js';

export const BITS = 16;
const LIFE = 10 * 60 * 1000;
const sign = (t, salt) => crypto.createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY).update(`mail:${t}.${salt}`).digest('hex');

export default async function handler(req, res) {
  if (!ready()) return refuse(res, 503, 'err.server', 'Not set up on this server yet.');
  try {
    if (req.method === 'GET') {
      const t = String(Date.now()), salt = crypto.randomBytes(12).toString('hex');
      return send(res, 200, { t, salt, sig: sign(t, salt), bits: BITS });
    }
    if (req.method !== 'POST') return refuse(res, 405, 'err.method', 'Use GET or POST.');
    const { t, salt, sig, x } = body(req), age = Date.now() - Number(t);
    if (!/^\d{13}$/.test(String(t)) || !/^[0-9a-f]{24}$/.test(String(salt)) || !/^\d{1,9}$/.test(String(x)) || !(age >= 0 && age < LIFE) || !sameSecret(sig, sign(t, salt))) return refuse(res, 400, 'err.check', 'The check has expired. Try again.');
    if (crypto.createHash('sha256').update(`${t}.${salt}.${x}`).digest().readUInt32BE(0) >>> (32 - BITS)) return refuse(res, 400, 'err.check', 'The check was not passed.');
    if (!(await allowed(req, 'mail', 10))) return refuse(res, 429, 'err.rate', 'Too many requests from this connection. Try again in 10 minutes.');
    return send(res, 200, { mail: ['xwaperspectives', 'gmail.com'].join('@') });
  } catch (err) {
    return failed(res, err);
  }
}
