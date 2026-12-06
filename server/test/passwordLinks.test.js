import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './fixture.js';
import { devOutbox } from '../src/mailer.js';

let qa;

before(async () => {
  qa = await fixture();
});

after(async () => {
  await qa?.close();
});

const NEW_PASSWORD = 'Steppe7Lantern';

/** Admin sends a link; returns the token taken from the email, like the student would click it. */
async function sendLink(username) {
  const before = devOutbox.length;
  const result = await qa.request('POST', '/admin/password-links', { username }, 'admin');
  assert.equal(result.code, 200, JSON.stringify(result.body));
  assert.equal(devOutbox.length, before + 1);
  const mail = devOutbox.at(-1);
  const token = /#set-password=([a-f0-9]{64})/.exec(mail.text)?.[1];
  assert.ok(token, 'the email contains a link');
  return { result, mail, token };
}

test('Admin sends a link to the address stored for the account', async () => {
  const { rows: [user] } = await qa.pool.query("SELECT email FROM portal_users WHERE username = 'a_bagdat'");
  const { result, mail, token } = await sendLink('a_bagdat');
  assert.equal(mail.to, user.email);
  assert.match(result.body.sentTo, /^\w\*\*\*\w@/);
  assert.equal(JSON.stringify(result.body).includes(token), false, 'the API never returns the token');
  const { rows } = await qa.pool.query('SELECT token_hash FROM portal_password_links WHERE username = $1', ['a_bagdat']);
  assert.equal(rows.length, 1);
  assert.notEqual(rows[0].token_hash, token, 'only a hash is stored');
});

test('Only an administrator can send links', async () => {
  const student = await qa.request('POST', '/admin/password-links', { username: 'a_bagdat' }, 'a_bagdat');
  assert.equal(student.code, 403);
  const guest = await qa.call('POST', '/admin/password-links', { username: 'a_bagdat' });
  assert.equal(guest.code, 401);
});

test('Unknown account gives 404', async () => {
  const result = await qa.request('POST', '/admin/password-links', { username: 'nobody_here' }, 'admin');
  assert.equal(result.code, 404);
});

test('The link sets the password once; the old password stops working', async () => {
  const { token } = await sendLink('a_bagdat');
  const check = await qa.call('POST', '/auth/password-link/check', { token });
  assert.equal(check.code, 200);
  assert.equal(check.body.username, 'a_bagdat');

  const set = await qa.call('POST', '/auth/password-link', { token, newPassword: NEW_PASSWORD });
  assert.equal(set.code, 200, JSON.stringify(set.body));

  const fresh = await qa.call('POST', '/auth/login', { username: 'a_bagdat', password: NEW_PASSWORD });
  assert.equal(fresh.code, 200);
  assert.equal(fresh.body.mustChangePassword, false);
  const old = await qa.login('a_bagdat');
  assert.equal(old.code, 401);

  const again = await qa.call('POST', '/auth/password-link', { token, newPassword: 'Another9Harbor' });
  assert.equal(again.code, 400);
  assert.equal(again.body.status, 'LINK_INVALID');
  const audit = await qa.pool.query("SELECT 1 FROM portal_audit WHERE username = 'a_bagdat' AND action = 'PASSWORD_SET_BY_LINK'");
  assert.equal(audit.rowCount, 1);
});

test('A link stops working after 30 minutes', async () => {
  const { token } = await sendLink('a_bagdat');
  const { rows: [link] } = await qa.pool.query(
    "SELECT expires_at - created_at AS ttl FROM portal_password_links WHERE username = 'a_bagdat' AND used_at IS NULL");
  assert.equal(link.ttl.minutes, 30);
  await qa.pool.query("UPDATE portal_password_links SET created_at = now() - interval '31 minutes', expires_at = now() - interval '1 minute' WHERE username = 'a_bagdat' AND used_at IS NULL");
  const result = await qa.call('POST', '/auth/password-link', { token, newPassword: 'Another9Harbor' });
  assert.equal(result.code, 400);
  assert.equal(result.body.status, 'LINK_INVALID');
});

test('A new link replaces the unused one', async () => {
  const first = await sendLink('a_bagdat');
  const second = await sendLink('a_bagdat');
  const old = await qa.call('POST', '/auth/password-link/check', { token: first.token });
  assert.equal(old.code, 400);
  const current = await qa.call('POST', '/auth/password-link/check', { token: second.token });
  assert.equal(current.code, 200);
});

test('Password rules still apply, and a rejected password does not use up the link', async () => {
  const { token } = await sendLink('a_bagdat');
  const weak = await qa.call('POST', '/auth/password-link', { token, newPassword: 'short1' });
  assert.equal(weak.code, 400);
  assert.equal(weak.body.status, 'WEAK_PASSWORD');
  const reused = await qa.call('POST', '/auth/password-link', { token, newPassword: NEW_PASSWORD });
  assert.equal(reused.code, 400);
  assert.equal(reused.body.status, 'PASSWORD_REUSED');
  const ok = await qa.call('POST', '/auth/password-link', { token, newPassword: 'Another9Harbor' });
  assert.equal(ok.code, 200);
});

test('Garbage tokens are rejected without touching the database rules', async () => {
  for (const token of [undefined, '', 'abc', 'g'.repeat(64), 'a'.repeat(64)]) {
    const result = await qa.call('POST', '/auth/password-link', { token, newPassword: 'Another9Harbor' });
    assert.equal(result.code, 400);
  }
});

test('Admin creates a student without a password and the link is sent instead', async () => {
  const student = {
    student_id: '24B099001', username: 'new_link', full_name: 'Dana Link',
    email: 'dana.link@kbtu.kz', major: 'Information Systems', year: 1, sendSetupLink: true,
  };
  const created = await qa.request('POST', '/admin/students', student, 'admin');
  assert.equal(created.code, 201, JSON.stringify(created.body));
  assert.match(created.body.message, /link sent/i);
  const mail = devOutbox.at(-1);
  assert.equal(mail.to, 'dana.link@kbtu.kz');
  const token = /#set-password=([a-f0-9]{64})/.exec(mail.text)[1];

  const before = await qa.call('POST', '/auth/login', { username: 'new_link', password: 'Steppe7Lantern' });
  assert.equal(before.code, 401, 'no password exists before the link is used');

  const set = await qa.call('POST', '/auth/password-link', { token, newPassword: 'Steppe7Lantern' });
  assert.equal(set.code, 200, JSON.stringify(set.body));
  const login = await qa.call('POST', '/auth/login', { username: 'new_link', password: 'Steppe7Lantern' });
  assert.equal(login.code, 200);
  assert.equal(login.body.mustChangePassword, false);
});

test('Creating an account still needs a password or a link', async () => {
  const result = await qa.request('POST', '/admin/students', {
    student_id: '24B099002', username: 'no_pass', full_name: 'No Pass',
    email: 'no.pass@kbtu.kz', major: 'Information Systems', year: 1,
  }, 'admin');
  assert.equal(result.code, 400);
});

test('In production without SMTP the link is not created', async () => {
  const saved = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const result = await qa.request('POST', '/admin/password-links', { username: 'a_bagdat' }, 'admin');
    assert.equal(result.code, 503);
  } finally {
    if (saved === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = saved;
  }
  const { rows } = await qa.pool.query(
    "SELECT 1 FROM portal_password_links WHERE username = 'a_bagdat' AND used_at IS NULL AND created_at > now() - interval '2 seconds'");
  assert.equal(rows.length, 0);
});
