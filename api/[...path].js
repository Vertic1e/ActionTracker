'use strict';

const { randomUUID, scryptSync } = require('node:crypto');
const { ensureSchema } = require('../lib/database');
const { HttpError } = require('../lib/errors');
const {
  SESSION_TTL_SECONDS,
  normalizeEmail,
  isValidEmail,
  isStrongPassword,
  hashPassword,
  verifyPassword,
  sha256,
  randomSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getSessionToken,
  isSameOrigin,
  setSecurityHeaders,
  clientIp,
  publicUser
} = require('../lib/security');
const { emptyWorkspace, normalizeWorkspace } = require('../lib/workspace');

const MAX_LOGIN_FAILURES_PER_EMAIL = 8;
const MAX_LOGIN_FAILURES_PER_IP = 40;
const INVITATION_TTL_SECONDS = 60 * 60 * 24 * 7;
const USER_ID_RE = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const dummySalt = Buffer.from('actiontracker-dummy-salt-32bytes!').subarray(0, 16);
const dummyHash = `scrypt$16384$8$1$${dummySalt.toString('base64url')}$${scryptSync('not-a-real-account-password', dummySalt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('base64url')}`;

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function' && typeof res.json === 'function') return res.status(status).json(body);
  res.end(JSON.stringify(body));
}

function bodyOf(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (error) { throw new HttpError(400, 'Request body must be valid JSON.', 'invalid_json'); }
  }
  return {};
}

function requireJson(req) {
  const contentType = String(req.headers?.['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') throw new HttpError(415, 'Send this request as JSON.', 'unsupported_media_type');
}

function requireSameOrigin(req) {
  if (!isSameOrigin(req)) throw new HttpError(403, 'Cross-origin requests are not allowed.', 'origin_rejected');
}

function parsePath(req) {
  const url = new URL(req.url || '/', `https://${req.headers?.host || 'localhost'}`);
  return url.pathname.replace(/^\/api\/?/, '/').replace(/\/$/, '') || '/';
}

async function loginRateLimit(pool, key) {
  const result = await pool.query(
    `INSERT INTO login_attempts (rate_key, window_started_at, failures)
     VALUES ($1, NOW(), 1)
     ON CONFLICT (rate_key) DO UPDATE SET
       failures = CASE
         WHEN login_attempts.window_started_at < NOW() - INTERVAL '15 minutes' THEN 1
         ELSE login_attempts.failures + 1
       END,
       window_started_at = CASE
         WHEN login_attempts.window_started_at < NOW() - INTERVAL '15 minutes' THEN NOW()
         ELSE login_attempts.window_started_at
       END
     RETURNING failures`,
    [key]
  );
  return Number(result.rows[0]?.failures || 0);
}

async function getAuthenticatedSession(req, res, pool, allowPasswordChange = false) {
  const token = getSessionToken(req);
  if (!token) {
    sendJson(res, 401, { error: 'Sign in is required.', code: 'unauthenticated' });
    return null;
  }
  const result = await pool.query(
    `SELECT s.token_hash, u.id, u.email, u.display_name, u.role, u.active, u.password_hash, u.must_change_password, u.created_at
     FROM app_sessions s
     JOIN app_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW() AND u.active = TRUE`,
    [sha256(token)]
  );
  if (!result.rowCount) {
    clearSessionCookie(req, res);
    sendJson(res, 401, { error: 'Your session has expired. Sign in again.', code: 'session_expired' });
    return null;
  }
  const user = result.rows[0];
  if (user.must_change_password && !allowPasswordChange) {
    sendJson(res, 403, { error: 'Change your temporary password before continuing.', code: 'password_change_required' });
    return null;
  }
  return { user, tokenHash: result.rows[0].token_hash };
}

async function insertSession(queryable, userId) {
  const token = randomSessionToken();
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await queryable.query(
    `INSERT INTO app_sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [tokenHash, userId, expiresAt]
  );
  return token;
}

async function issueSession(pool, req, res, userId, expectedPasswordHash) {
  const client = await pool.connect();
  let token;
  let user;
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT id, email, display_name, role, active, password_hash, must_change_password, created_at
       FROM app_users WHERE id = $1 FOR UPDATE`,
      [userId]
    );
    user = result.rows[0];
    if (!user?.active || user.password_hash !== expectedPasswordHash) {
      throw new HttpError(401, 'Email or password is incorrect.', 'invalid_credentials');
    }
    token = await insertSession(client, userId);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
  setSessionCookie(req, res, token, SESSION_TTL_SECONDS);
  return user;
}

function emptyWorkspaceRow() {
  return emptyWorkspace();
}

async function handleLogin(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const body = bodyOf(req);
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || email.length > 254 || !password || password.length > 256) {
    throw new HttpError(400, 'Enter your email and password.', 'invalid_credentials');
  }
  const emailRateKey = sha256(`email\n${email}`);
  const ipRateKey = sha256(`ip\n${clientIp(req)}`);
  const [emailFailures, ipFailures] = await Promise.all([
    loginRateLimit(pool, emailRateKey),
    loginRateLimit(pool, ipRateKey)
  ]);
  if (emailFailures > MAX_LOGIN_FAILURES_PER_EMAIL || ipFailures > MAX_LOGIN_FAILURES_PER_IP) {
    throw new HttpError(429, 'Too many sign-in attempts. Try again in 15 minutes.', 'rate_limited');
  }

  const result = await pool.query(
    `SELECT id, email, display_name, role, password_hash, active, must_change_password, created_at
     FROM app_users WHERE email = $1 LIMIT 1`,
    [email]
  );
  const user = result.rows[0];
  const passwordValid = await verifyPassword(password, user?.password_hash || dummyHash);
  if (!user || !user.active || !passwordValid) throw new HttpError(401, 'Email or password is incorrect.', 'invalid_credentials');

  await pool.query('DELETE FROM login_attempts WHERE rate_key = $1 OR rate_key = $2', [emailRateKey, ipRateKey]);
  const authenticatedUser = await issueSession(pool, req, res, user.id, user.password_hash);
  sendJson(res, 200, { user: publicUser(authenticatedUser) });
}

async function handleSession(req, res, pool) {
  const session = await getAuthenticatedSession(req, res, pool, true);
  if (!session) return;
  sendJson(res, 200, { user: publicUser(session.user) });
}

async function handleLogout(req, res, pool) {
  requireSameOrigin(req);
  const token = getSessionToken(req);
  if (token) await pool.query('DELETE FROM app_sessions WHERE token_hash = $1', [sha256(token)]);
  clearSessionCookie(req, res);
  sendJson(res, 200, { ok: true });
}

async function handleChangePassword(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const session = await getAuthenticatedSession(req, res, pool, true);
  if (!session) return;
  const body = bodyOf(req);
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  if (!currentPassword || currentPassword.length > 256) throw new HttpError(400, 'Enter your current password.', 'invalid_current_password');
  if (!isStrongPassword(newPassword)) throw new HttpError(400, 'Use at least 14 characters with at least three character types.', 'weak_password');
  if (currentPassword === newPassword) throw new HttpError(400, 'Choose a password different from the temporary password.', 'password_unchanged');
  const valid = await verifyPassword(currentPassword, session.user.password_hash);
  if (!valid) throw new HttpError(401, 'Current password is incorrect.', 'invalid_current_password');
  const passwordHash = await hashPassword(newPassword);
  const client = await pool.connect();
  let token;
  let updatedUser;
  try {
    await client.query('BEGIN');
    const current = await client.query('SELECT password_hash, active FROM app_users WHERE id = $1 FOR UPDATE', [session.user.id]);
    if (!current.rowCount || !current.rows[0].active || current.rows[0].password_hash !== session.user.password_hash) {
      throw new HttpError(401, 'Your password changed in another session. Sign in again.', 'session_changed');
    }
    await client.query('UPDATE app_users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE id = $2', [passwordHash, session.user.id]);
    await client.query('DELETE FROM app_sessions WHERE user_id = $1', [session.user.id]);
    token = await insertSession(client, session.user.id);
    const updated = await client.query(
      'SELECT id, email, display_name, role, active, must_change_password, created_at FROM app_users WHERE id = $1',
      [session.user.id]
    );
    updatedUser = updated.rows[0];
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
  setSessionCookie(req, res, token, SESSION_TTL_SECONDS);
  sendJson(res, 200, { user: publicUser(updatedUser) });
}

async function handleWorkspaceGet(req, res, pool) {
  const session = await getAuthenticatedSession(req, res, pool);
  if (!session) return;
  const result = await pool.query('SELECT data, revision FROM workspace_state WHERE workspace_id = 1');
  const row = result.rows[0];
  sendJson(res, 200, { workspace: row?.data || emptyWorkspaceRow(), revision: Number(row?.revision || 1) });
}

async function handleWorkspacePut(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const session = await getAuthenticatedSession(req, res, pool);
  if (!session) return;
  const body = bodyOf(req);
  const submittedRevision = Number(body.revision);
  if (!Number.isSafeInteger(submittedRevision) || submittedRevision < 1) throw new HttpError(400, 'Workspace revision is missing or invalid.', 'invalid_revision');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query('SELECT data, revision FROM workspace_state WHERE workspace_id = 1 FOR UPDATE');
    const row = result.rows[0];
    if (!row) throw new Error('Workspace state is missing');
    const revision = Number(row.revision);
    if (submittedRevision !== revision) {
      await client.query('ROLLBACK');
      sendJson(res, 409, { error: 'This workspace changed in another session. Reload and retry.', code: 'workspace_conflict', workspace: row.data, revision });
      return;
    }
    const workspace = normalizeWorkspace(body.workspace, session.user, row.data);
    const updated = await client.query(
      `UPDATE workspace_state SET data = $1::jsonb, revision = revision + 1, updated_at = NOW()
       WHERE workspace_id = 1 RETURNING data, revision`,
      [JSON.stringify(workspace)]
    );
    await client.query('COMMIT');
    sendJson(res, 200, { workspace: updated.rows[0].data, revision: Number(updated.rows[0].revision) });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function requireAdmin(req, res, pool) {
  const session = await getAuthenticatedSession(req, res, pool);
  if (!session) return null;
  if (session.user.role !== 'admin') {
    sendJson(res, 403, { error: 'Administrator permission is required.', code: 'forbidden' });
    return null;
  }
  return session;
}

async function handleUsersGet(req, res, pool) {
  const session = await requireAdmin(req, res, pool);
  if (!session) return;
  const result = await pool.query(
    `SELECT id, email, display_name, role, active, must_change_password, created_at
     FROM app_users ORDER BY created_at ASC, email ASC`
  );
  sendJson(res, 200, { users: result.rows.map(publicUser) });
}

async function handleUserCreate(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const session = await requireAdmin(req, res, pool);
  if (!session) return;
  const body = bodyOf(req);
  const email = normalizeEmail(body.email);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const role = body.role === 'admin' ? 'admin' : (body.role === 'user' ? 'user' : '');
  const password = typeof body.password === 'string' ? body.password : '';
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.', 'invalid_email');
  if (!name || name.length > 100) throw new HttpError(400, 'Display name is required (100 characters maximum).', 'invalid_name');
  if (!role) throw new HttpError(400, 'Choose an allowed role.', 'invalid_role');
  if (!isStrongPassword(password)) throw new HttpError(400, 'Temporary password must be at least 14 characters with at least three character types.', 'weak_password');
  const passwordHash = await hashPassword(password);
  const id = randomUUID();
  try {
    const result = await pool.query(
      `INSERT INTO app_users (id, email, display_name, role, password_hash, active, must_change_password)
       VALUES ($1, $2, $3, $4, $5, TRUE, TRUE)
       RETURNING id, email, display_name, role, active, must_change_password, created_at`,
      [id, email, name, role, passwordHash]
    );
    sendJson(res, 201, { user: publicUser(result.rows[0]) });
  } catch (error) {
    if (error.code === '23505') throw new HttpError(409, 'An account with that email already exists.', 'email_exists');
    throw error;
  }
}

function publicInvitation(invitation) {
  return {
    id: invitation.id,
    email: invitation.email,
    createdBy: invitation.created_by,
    createdByName: invitation.created_by_name,
    createdAt: invitation.created_at,
    expiresAt: invitation.expires_at,
    acceptedAt: invitation.accepted_at,
    revokedAt: invitation.revoked_at
  };
}

async function handleInvitationsGet(req, res, pool) {
  const session = await getAuthenticatedSession(req, res, pool);
  if (!session) return;
  const isWorkspaceAdmin = session.user.role === 'admin';
  const result = await pool.query(
    `SELECT i.id, i.email, i.created_by, u.display_name AS created_by_name,
            i.created_at, i.expires_at, i.accepted_at, i.revoked_at
     FROM app_invitations i
     JOIN app_users u ON u.id = i.created_by
     ${isWorkspaceAdmin ? '' : 'WHERE i.created_by = $1'}
     ORDER BY i.created_at DESC
     LIMIT 100`,
    isWorkspaceAdmin ? [] : [session.user.id]
  );
  sendJson(res, 200, { invitations: result.rows.map(publicInvitation) });
}

async function handleInvitationCreate(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const session = await getAuthenticatedSession(req, res, pool);
  if (!session) return;
  const body = bodyOf(req);
  const email = normalizeEmail(body.email);
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.', 'invalid_email');
  const existingAccount = await pool.query('SELECT id FROM app_users WHERE email = $1 LIMIT 1', [email]);
  if (existingAccount.rowCount) throw new HttpError(409, 'An account with that email already exists. Ask an administrator to manage the existing account.', 'email_exists');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const accountCheck = await client.query('SELECT id FROM app_users WHERE email = $1 LIMIT 1', [email]);
    if (accountCheck.rowCount) throw new HttpError(409, 'An account with that email already exists. Ask an administrator to manage the existing account.', 'email_exists');
    const pending = await client.query(
      `SELECT id FROM app_invitations
       WHERE email = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > NOW()
       FOR UPDATE`,
      [email]
    );
    if (pending.rowCount) throw new HttpError(409, 'An unexpired invitation already exists for that email.', 'invitation_exists');
    await client.query(
      `UPDATE app_invitations SET revoked_at = NOW()
       WHERE email = $1 AND accepted_at IS NULL AND revoked_at IS NULL`,
      [email]
    );
    const id = randomUUID();
    const token = randomSessionToken();
    const expiresAt = new Date(Date.now() + INVITATION_TTL_SECONDS * 1000);
    const inserted = await client.query(
      `INSERT INTO app_invitations (id, email, token_hash, created_by, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, created_by, expires_at, created_at, accepted_at, revoked_at`,
      [id, email, sha256(token), session.user.id, expiresAt]
    );
    await client.query('COMMIT');
    const invitation = { ...inserted.rows[0], created_by_name: session.user.display_name };
    sendJson(res, 201, { invitation: publicInvitation(invitation), token });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    if (error.code === '23505') throw new HttpError(409, 'An invitation is already pending for that email.', 'invitation_exists');
    throw error;
  } finally {
    client.release();
  }
}

async function handleInvitationLookup(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const body = bodyOf(req);
  const token = typeof body.token === 'string' ? body.token : '';
  if (token.length < 32 || token.length > 128) throw new HttpError(410, 'This invitation is invalid, expired, or has already been used.', 'invitation_unavailable');
  const result = await pool.query(
    `SELECT email, expires_at FROM app_invitations
     WHERE token_hash = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > NOW()`,
    [sha256(token)]
  );
  if (!result.rowCount) throw new HttpError(410, 'This invitation is invalid, expired, or has already been used.', 'invitation_unavailable');
  sendJson(res, 200, { invitation: { email: result.rows[0].email, expiresAt: result.rows[0].expires_at } });
}

async function handleInvitationAccept(req, res, pool) {
  requireSameOrigin(req);
  requireJson(req);
  const body = bodyOf(req);
  const token = typeof body.token === 'string' ? body.token : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (token.length < 32 || token.length > 128) throw new HttpError(410, 'This invitation is invalid, expired, or has already been used.', 'invitation_unavailable');
  if (!name || name.length > 100) throw new HttpError(400, 'Display name is required (100 characters maximum).', 'invalid_name');
  if (!isStrongPassword(password)) throw new HttpError(400, 'Use at least 14 characters with at least three character types.', 'weak_password');

  const client = await pool.connect();
  let sessionToken;
  let createdUser;
  try {
    await client.query('BEGIN');
    const invitation = await client.query(
      `SELECT id, email FROM app_invitations
       WHERE token_hash = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > NOW()
       FOR UPDATE`,
      [sha256(token)]
    );
    if (!invitation.rowCount) throw new HttpError(410, 'This invitation is invalid, expired, or has already been used.', 'invitation_unavailable');
    const email = invitation.rows[0].email;
    const existing = await client.query('SELECT id FROM app_users WHERE email = $1 LIMIT 1', [email]);
    if (existing.rowCount) throw new HttpError(409, 'An account with this email already exists. Contact your administrator.', 'email_exists');

    const userId = randomUUID();
    const passwordHash = await hashPassword(password);
    const inserted = await client.query(
      `INSERT INTO app_users (id, email, display_name, role, password_hash, active, must_change_password)
       VALUES ($1, $2, $3, 'user', $4, TRUE, FALSE)
       RETURNING id, email, display_name, role, active, must_change_password, created_at`,
      [userId, email, name, passwordHash]
    );
    await client.query('UPDATE app_invitations SET accepted_by = $1, accepted_at = NOW() WHERE id = $2', [userId, invitation.rows[0].id]);
    sessionToken = await insertSession(client, userId);
    createdUser = inserted.rows[0];
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    if (error.code === '23505') throw new HttpError(409, 'An account with this email already exists. Contact your administrator.', 'email_exists');
    throw error;
  } finally {
    client.release();
  }
  setSessionCookie(req, res, sessionToken, SESSION_TTL_SECONDS);
  sendJson(res, 201, { user: publicUser(createdUser) });
}

async function handleInvitationRevoke(req, res, pool, id) {
  requireSameOrigin(req);
  requireJson(req);
  const session = await getAuthenticatedSession(req, res, pool);
  if (!session) return;
  if (!USER_ID_RE.test(id || '')) throw new HttpError(400, 'Invitation id is invalid.', 'invalid_invitation_id');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT id, created_by, accepted_at, revoked_at FROM app_invitations WHERE id = $1 FOR UPDATE`,
      [id]
    );
    if (!result.rowCount || (result.rows[0].created_by !== session.user.id && session.user.role !== 'admin')) {
      throw new HttpError(404, 'Invitation not found.', 'invitation_not_found');
    }
    if (result.rows[0].accepted_at || result.rows[0].revoked_at) {
      throw new HttpError(409, 'This invitation is no longer pending.', 'invitation_not_pending');
    }
    await client.query('UPDATE app_invitations SET revoked_at = NOW() WHERE id = $1', [id]);
    await client.query('COMMIT');
    sendJson(res, 200, { ok: true });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function handleUserUpdate(req, res, pool, id) {
  requireSameOrigin(req);
  requireJson(req);
  const session = await requireAdmin(req, res, pool);
  if (!session) return;
  const body = bodyOf(req);
  if (!USER_ID_RE.test(id || '')) throw new HttpError(400, 'User id is invalid.', 'invalid_user_id');
  if (body.active !== undefined && typeof body.active !== 'boolean') throw new HttpError(400, 'Account status must be true or false.', 'invalid_active_state');
  if (body.role !== undefined && !['admin', 'user'].includes(body.role)) throw new HttpError(400, 'Choose an allowed role.', 'invalid_role');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT lock_id FROM admin_mutation_lock WHERE lock_id = 1 FOR UPDATE');
    const existing = await client.query('SELECT id, role, active FROM app_users WHERE id = $1 FOR UPDATE', [id]);
    if (!existing.rowCount) throw new HttpError(404, 'Account not found.', 'user_not_found');
    const oldUser = existing.rows[0];
    const active = body.active === undefined ? oldUser.active : body.active;
    const role = body.role === undefined ? oldUser.role : body.role;
    if (id === session.user.id && (!active || role !== 'admin')) throw new HttpError(400, 'You cannot disable or demote your own administrator account.', 'self_lockout');
    if (oldUser.role === 'admin' && oldUser.active && (!active || role !== 'admin')) {
      const count = await client.query("SELECT COUNT(*)::int AS count FROM app_users WHERE role = 'admin' AND active = TRUE");
      if (Number(count.rows[0].count) <= 1) throw new HttpError(400, 'The last active administrator cannot be disabled or demoted.', 'last_admin');
    }
    const updated = await client.query(
      `UPDATE app_users SET active = $1, role = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING id, email, display_name, role, active, must_change_password, created_at`,
      [active, role, id]
    );
    if (!active) {
      await client.query('DELETE FROM app_sessions WHERE user_id = $1', [id]);
      await client.query(
        `UPDATE app_invitations SET revoked_at = NOW()
         WHERE created_by = $1 AND accepted_at IS NULL AND revoked_at IS NULL`,
        [id]
      );
    }
    await client.query('COMMIT');
    sendJson(res, 200, { user: publicUser(updated.rows[0]) });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function handler(req, res) {
  setSecurityHeaders(req, res);
  try {
    const path = parsePath(req);
    const method = String(req.method || 'GET').toUpperCase();
    if (path === '/auth/login' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleLogin(req, res, pool);
    }
    if (path === '/auth/session' && method === 'GET') {
      const pool = await ensureSchema();
      return await handleSession(req, res, pool);
    }
    if (path === '/auth/logout' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleLogout(req, res, pool);
    }
    if (path === '/auth/change-password' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleChangePassword(req, res, pool);
    }
    if (path === '/workspace' && method === 'GET') {
      const pool = await ensureSchema();
      return await handleWorkspaceGet(req, res, pool);
    }
    if (path === '/workspace' && method === 'PUT') {
      const pool = await ensureSchema();
      return await handleWorkspacePut(req, res, pool);
    }
    if (path === '/admin/users' && method === 'GET') {
      const pool = await ensureSchema();
      return await handleUsersGet(req, res, pool);
    }
    if (path === '/admin/users' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleUserCreate(req, res, pool);
    }
    if (path === '/invitations' && method === 'GET') {
      const pool = await ensureSchema();
      return await handleInvitationsGet(req, res, pool);
    }
    if (path === '/invitations' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleInvitationCreate(req, res, pool);
    }
    if (path === '/invitations/lookup' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleInvitationLookup(req, res, pool);
    }
    if (path === '/invitations/accept' && method === 'POST') {
      const pool = await ensureSchema();
      return await handleInvitationAccept(req, res, pool);
    }
    const invitationMatch = path.match(/^\/invitations\/([^/]+)$/);
    if (invitationMatch && method === 'DELETE') {
      const pool = await ensureSchema();
      return await handleInvitationRevoke(req, res, pool, invitationMatch[1]);
    }
    const userMatch = path.match(/^\/admin\/users\/([^/]+)$/);
    if (userMatch && method === 'PATCH') {
      const pool = await ensureSchema();
      return await handleUserUpdate(req, res, pool, userMatch[1]);
    }
    return sendJson(res, 404, { error: 'Not found.', code: 'not_found' });
  } catch (error) {
    if (error instanceof HttpError) return sendJson(res, error.status, { error: error.message, code: error.code });
    const route = (req.url || '').split('?')[0];
    console.error(`ActionTracker API error (${route}):`, error.message);
    const missingConfig = /DATABASE_URL/.test(error.message) || /not configured/i.test(error.message);
    return sendJson(res, missingConfig ? 503 : 500, {
      error: missingConfig ? 'Secure data storage is not configured. Contact the workspace administrator.' : 'The request could not be completed.',
      code: missingConfig ? 'service_not_configured' : 'server_error'
    });
  }
}

module.exports = handler;
