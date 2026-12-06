// One-time password links (first password or reset) sent to the account's email.
//
//   POST /api/admin/password-links         { username }            admin sends a link (routes/admin.js)
//   POST /api/auth/password-link/check     { token }               the set-password page checks the link
//   POST /api/auth/password-link           { token, newPassword }  the person chooses the password
//
// The token is 32 random bytes. Only its SHA-256 hash is stored. A link works once and for
// PASSWORD_LINK_MINUTES (default 30). A new link replaces the unused ones of the same account.
// The website puts the token after "#", so it is never sent to a server log as part of a URL.
import { createHash, randomBytes } from 'node:crypto';
import { Router } from 'express';
import { pool } from './db.js';
import { reply, route } from './http.js';
import { transaction } from './transaction.js';
import { sendMail } from './mailer.js';
import { audit, ensureDatabaseAccount, hashPassword, publicUser, saveDatabasePassword, verifyDatabasePassword } from './auth.js';
import { checkPassword } from './passwordPolicy.js';

const digest = (value) => createHash('sha256').update(value).digest('hex');
const isToken = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const minutes = () => {
  const value = Number(process.env.PASSWORD_LINK_MINUTES || 30);
  return Number.isInteger(value) && value >= 5 && value <= 1440 ? value : 30;
};
const appUrl = () => (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
const INVALID = 'This link is invalid, already used or expired. Ask the administrator for a new one.';

/** Hides most of an address for the admin's screen: a_bagdat@kbtu.kz -> a***t@kbtu.kz */
export const maskEmail = (email) => {
  const [name, domain] = String(email).split('@');
  return (name.length <= 2 ? name[0] + '*' : name[0] + '***' + name.at(-1)) + '@' + domain;
};

/**
 * Creates a link for one account and emails it. Run inside a transaction (db):
 * if the email cannot be sent, the link is rolled back too.
 */
export async function issuePasswordLink(db, username, createdBy) {
  const { rows } = await db.query('SELECT username, full_name, email FROM portal_users WHERE username = $1', [username]);
  if (rows.length !== 1) return null;
  const user = rows[0];
  if (!user.email) return null;
  await ensureDatabaseAccount(db, user.username);
  const token = randomBytes(32).toString('hex');
  const ttl = minutes();
  await db.query('DELETE FROM portal_password_links WHERE username = $1 AND used_at IS NULL', [user.username]);
  const { rows: [link] } = await db.query(
    `INSERT INTO portal_password_links (token_hash, username, sent_to, created_by, expires_at)
     VALUES ($1, $2, $3, $4, now() + make_interval(mins => $5)) RETURNING expires_at`,
    [digest(token), user.username, user.email, createdBy, ttl]);
  await sendMail({
    to: user.email,
    subject: 'KBTU Portal: set your password',
    text: [
      'Hello, ' + user.full_name + '!',
      '',
      'Use this link to set the password for your KBTU Portal account (' + user.username + '):',
      appUrl() + '/#set-password=' + token,
      '',
      'The link works once and only for ' + ttl + ' minutes.',
      'If you did not expect this email, ignore it: your account does not change.',
    ].join('\n'),
  });
  return { username: user.username, sentTo: maskEmail(user.email), expiresAt: link.expires_at };
}

// Simple limit per address: a token cannot be guessed, but do not let anyone try millions.
const attempts = new Map();
function tooMany(req) {
  const now = Date.now();
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  const entry = attempts.get(req.ip) || { count: 0, until: now + 60000 };
  entry.count++;
  if (!attempts.has(req.ip) && attempts.size >= 10000) return true;
  attempts.set(req.ip, entry);
  return entry.count > 20;
}

const findLink = (db, token, lock = false) => db.query(
  `SELECT l.username, l.expires_at, u.*
   FROM portal_password_links l JOIN portal_users u USING (username)
   WHERE l.token_hash = $1 AND l.used_at IS NULL AND l.expires_at > now()` + (lock ? ' FOR UPDATE OF l' : ''),
  [digest(token)]).then((result) => result.rows.length === 1 ? result.rows[0] : null);

export const passwordLinks = Router();

passwordLinks.post('/api/auth/password-link/check', route(async (req, res) => {
  if (tooMany(req)) return reply(res, 429, 'TRY_LATER', 'Too many attempts. Wait a minute.');
  const token = req.body?.token;
  const row = isToken(token) ? await findLink(pool, token) : null;
  if (!row) return reply(res, 400, 'LINK_INVALID', INVALID);
  res.json({ username: row.username, fullName: row.full_name, expiresAt: row.expires_at });
}));

passwordLinks.post('/api/auth/password-link', route(async (req, res) => {
  if (tooMany(req)) return reply(res, 429, 'TRY_LATER', 'Too many attempts. Wait a minute.');
  const { token, newPassword } = req.body ?? {};
  if (!isToken(token)) return reply(res, 400, 'LINK_INVALID', INVALID);
  if (typeof newPassword !== 'string' || newPassword.length > 128) {
    return reply(res, 400, 'BAD_REQUEST', 'Enter a new password.');
  }

  const result = await transaction(async (db) => {
    const row = await findLink(db, token, true);
    if (!row) return { code: 400, status: 'LINK_INVALID', message: INVALID };
    const user = publicUser(row);
    const errors = checkPassword(newPassword, user);
    if (errors.length) return { code: 400, status: 'WEAK_PASSWORD', message: errors[0], errors };

    await ensureDatabaseAccount(db, user.username);
    const { rows: [account] } = await db.query('SELECT * FROM user_credentials WHERE username = $1 FOR UPDATE', [user.username]);
    const { rows: history } = await db.query(
      'SELECT password_hash, salt, iterations FROM password_history WHERE username = $1 ORDER BY history_id DESC LIMIT 2',
      [user.username]);
    for (const old of [account, ...history]) {
      if (await verifyDatabasePassword(newPassword, old)) {
        return { code: 400, status: 'PASSWORD_REUSED', message: 'You cannot reuse one of your last 3 passwords.' };
      }
    }

    await saveDatabasePassword(db, user.username, newPassword);
    await db.query(
      `INSERT INTO portal_credentials (username, password_hash, must_change) VALUES ($1, $2, false)
       ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, must_change = false`,
      [user.username, await hashPassword(newPassword)]);
    await db.query('UPDATE portal_password_links SET used_at = now() WHERE token_hash = $1', [digest(token)]);
    await db.query('DELETE FROM portal_password_links WHERE username = $1 AND used_at IS NULL', [user.username]);
    await db.query('DELETE FROM portal_sessions WHERE username = $1', [user.username]);
    await audit(user, 'PASSWORD_SET_BY_LINK', 'Set the password with an email link', db);
    return { code: 200 };
  });

  if (result.code !== 200) {
    const { code, status, message, ...extra } = result;
    return reply(res, code, status, message, extra);
  }
  res.json({ ok: true, message: 'Password saved. You can sign in now.' });
}));
