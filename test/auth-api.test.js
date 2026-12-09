'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { newDb } = require('pg-mem');
const { setPoolForTests, resetPoolForTests } = require('../lib/database');
const handler = require('../api/[...path].js');

const ADMIN_EMAIL = 'admin@example.test';
const ADMIN_PASSWORD = 'Initial-Admin-Password-837!';
const USER_EMAIL = 'analyst@example.test';
const USER_PASSWORD = 'Temporary-User-Password-837!';
const NEW_ADMIN_PASSWORD = 'Replaced-Admin-Password-837!';
const NEW_USER_PASSWORD = 'Replaced-User-Password-837!';
const today = new Date().toISOString().slice(0, 10);

function responseObject() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    end(value) { this.body = String(value || ''); }
  };
}

function requestObject(method, url, { body, cookie, origin = 'http://localhost:4173', remoteAddress = '127.0.0.1' } = {}) {
  return {
    method,
    url,
    body,
    headers: {
      host: 'localhost:4173',
      origin,
      ...(cookie ? { cookie } : {}),
      ...(body !== undefined ? { 'content-type': 'application/json' } : {})
    },
    socket: { remoteAddress, encrypted: false }
  };
}

async function call(method, url, options = {}) {
  const req = requestObject(method, url, options);
  const res = responseObject();
  await handler(req, res);
  let data = {};
  try { data = JSON.parse(res.body || '{}'); } catch (error) { /* the API should always return JSON */ }
  return { req, res, data };
}

function cookieFrom(response) {
  const value = response.res.headers['set-cookie'];
  assert.ok(value, 'server returned a session cookie');
  const cookie = Array.isArray(value) ? value[0] : value;
  return cookie.split(';')[0];
}

let adminCookie;
let userCookie;
let adminId;
let userId;
let revision;

test('server-side authentication, role checks, password rotation, and workspace ownership', async t => {
  const priorNodeEnv = process.env.NODE_ENV;
  const priorAdminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const priorAdminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  process.env.NODE_ENV = 'test';
  process.env.BOOTSTRAP_ADMIN_EMAIL = ADMIN_EMAIL;
  process.env.BOOTSTRAP_ADMIN_PASSWORD = ADMIN_PASSWORD;
  const memoryDb = newDb({ autoCreateForeignKeyIndices: true });
  const adapter = memoryDb.adapters.createPg();
  const pool = new adapter.Pool();
  setPoolForTests(pool);
  t.after(async () => {
    await pool.end();
    resetPoolForTests();
    if (priorNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = priorNodeEnv;
    if (priorAdminEmail === undefined) delete process.env.BOOTSTRAP_ADMIN_EMAIL;
    else process.env.BOOTSTRAP_ADMIN_EMAIL = priorAdminEmail;
    if (priorAdminPassword === undefined) delete process.env.BOOTSTRAP_ADMIN_PASSWORD;
    else process.env.BOOTSTRAP_ADMIN_PASSWORD = priorAdminPassword;
  });

  const anonymous = await call('GET', '/api/workspace');
  assert.equal(anonymous.res.statusCode, 401, 'workspace API rejects anonymous access');
  const anonymousUsers = await call('GET', '/api/admin/users');
  assert.equal(anonymousUsers.res.statusCode, 401, 'admin user list rejects anonymous access');

  const adminLogin = await call('POST', '/api/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
  assert.equal(adminLogin.res.statusCode, 200);
  assert.equal(adminLogin.data.user.role, 'admin');
  assert.equal(adminLogin.data.user.mustChangePassword, true);
  assert.doesNotMatch(JSON.stringify(adminLogin.data), /password_hash|passwordHash/i);
  const adminCookieHeader = adminLogin.res.headers['set-cookie'];
  assert.match(Array.isArray(adminCookieHeader) ? adminCookieHeader[0] : adminCookieHeader, /HttpOnly/);
  assert.match(Array.isArray(adminCookieHeader) ? adminCookieHeader[0] : adminCookieHeader, /SameSite=Strict/);
  adminCookie = cookieFrom(adminLogin);

  const blockedWorkspace = await call('GET', '/api/workspace', { cookie: adminCookie });
  assert.equal(blockedWorkspace.res.statusCode, 403, 'temporary-password account cannot load workspace data');

  const adminChange = await call('POST', '/api/auth/change-password', {
    cookie: adminCookie,
    body: { currentPassword: ADMIN_PASSWORD, newPassword: NEW_ADMIN_PASSWORD }
  });
  assert.equal(adminChange.res.statusCode, 200, JSON.stringify(adminChange.data));
  assert.equal(adminChange.data.user.mustChangePassword, false);
  adminCookie = cookieFrom(adminChange);
  adminId = adminChange.data.user.id;

  const firstLoad = await call('GET', '/api/workspace', { cookie: adminCookie });
  assert.equal(firstLoad.res.statusCode, 200);
  assert.deepEqual(firstLoad.data.workspace.projects, []);
  revision = firstLoad.data.revision;

  const createdUser = await call('POST', '/api/admin/users', {
    cookie: adminCookie,
    body: { name: 'Security Analyst', email: USER_EMAIL, role: 'user', password: USER_PASSWORD }
  });
  assert.equal(createdUser.res.statusCode, 201);
  assert.equal(createdUser.data.user.role, 'user');
  assert.equal(createdUser.data.user.mustChangePassword, true);
  userId = createdUser.data.user.id;

  const userLogin = await call('POST', '/api/auth/login', { body: { email: USER_EMAIL, password: USER_PASSWORD } });
  assert.equal(userLogin.res.statusCode, 200);
  userCookie = cookieFrom(userLogin);
  const userWorkspaceBlocked = await call('GET', '/api/workspace', { cookie: userCookie });
  assert.equal(userWorkspaceBlocked.res.statusCode, 403);
  const userChange = await call('POST', '/api/auth/change-password', {
    cookie: userCookie,
    body: { currentPassword: USER_PASSWORD, newPassword: NEW_USER_PASSWORD }
  });
  assert.equal(userChange.res.statusCode, 200);
  userCookie = cookieFrom(userChange);

  const userAdminEndpoint = await call('GET', '/api/admin/users', { cookie: userCookie });
  assert.equal(userAdminEndpoint.res.statusCode, 403, 'normal-user role is enforced server-side');
  const userAdminMutation = await call('POST', '/api/admin/users', {
    cookie: userCookie,
    body: { name: 'Attempted Admin', email: 'unauthorized@example.test', role: 'admin', password: 'Attempted-Password-837!' }
  });
  assert.equal(userAdminMutation.res.statusCode, 403, 'normal users cannot create accounts through the API');

  const project = {
    id: 'project-test', name: 'Authorized assessment', client: 'Internal', kind: 'Vulnerability assessment',
    status: 'active', color: 'teal', startDate: today, dueDate: '', statusSince: today, description: ''
  };
  const task = {
    id: 'task-test', projectId: project.id, title: 'Review baseline', status: 'todo', priority: 'medium',
    startDate: today, dueDate: '', description: '', completedAt: null
  };
  const adminActivity = {
    id: 'activity-admin', projectId: project.id, taskId: task.id, taskTitle: task.title, date: today,
    time: '09:00', hours: 1, category: 'Assessment', summary: 'Admin-owned review entry.', createdBy: 'forged-owner'
  };
  const adminSave = await call('PUT', '/api/workspace', {
    cookie: adminCookie,
    body: { revision, workspace: { version: 1, settings: { staleAfterDays: 7 }, projects: [project], tasks: [task], activities: [adminActivity], assets: [] } }
  });
  assert.equal(adminSave.res.statusCode, 200);
  revision = adminSave.data.revision;
  assert.equal(adminSave.data.workspace.projects.length, 1);

  const userRead = await call('GET', '/api/workspace', { cookie: userCookie });
  assert.equal(userRead.res.statusCode, 200);
  assert.equal(userRead.data.workspace.projects[0].id, project.id);
  const userRevision = userRead.data.revision;
  const maliciousProjectChange = { ...project, name: 'Tampered project' };
  const userSave = await call('PUT', '/api/workspace', {
    cookie: userCookie,
    body: {
      revision: userRevision,
      workspace: {
        version: 1,
        settings: { staleAfterDays: 30 },
        projects: [maliciousProjectChange],
        tasks: [{ ...task, status: 'in-progress' }],
        activities: [
          { ...adminActivity, summary: 'Tampered admin activity.', createdBy: userId },
          { id: 'activity-user', projectId: project.id, taskId: task.id, taskTitle: task.title, date: today, time: '10:00', hours: 1, category: 'Assessment', summary: 'Reviewed baseline.', createdBy: 'forged-id' }
        ],
        assets: [{ id: 'forged-asset', name: 'not-allowed', type: 'Server', environment: 'Internal', criticality: 'Low', owner: '', projectId: project.id, lastReviewed: today, notes: '' }]
      }
    }
  });
  assert.equal(userSave.res.statusCode, 200);
  assert.equal(userSave.data.workspace.projects[0].name, 'Authorized assessment', 'normal user cannot change project data');
  assert.equal(userSave.data.workspace.settings.staleAfterDays, 7, 'normal user cannot change admin settings');
  assert.equal(userSave.data.workspace.assets.length, 0, 'normal user cannot create inventory assets');
  assert.equal(userSave.data.workspace.activities[0].summary, 'Admin-owned review entry.', 'normal user cannot edit another account\'s activity');
  assert.equal(userSave.data.workspace.activities[1].createdBy, userId, 'activity ownership is assigned by the server');

  const refreshed = await call('GET', '/api/workspace', { cookie: userCookie });
  const deleteTask = await call('PUT', '/api/workspace', {
    cookie: userCookie,
    body: { revision: refreshed.data.revision, workspace: { ...refreshed.data.workspace, tasks: [] } }
  });
  assert.equal(deleteTask.res.statusCode, 403, 'normal users cannot delete checklist records');

  const badOrigin = await call('POST', '/api/auth/logout', { cookie: userCookie, origin: 'https://attacker.example', body: {} });
  assert.equal(badOrigin.res.statusCode, 403, 'CSRF origin validation rejects cross-origin state changes');

  const selfDemotion = await call('PATCH', `/api/admin/users/${adminId}`, {
    cookie: adminCookie,
    body: { role: 'user' }
  });
  assert.equal(selfDemotion.res.statusCode, 400, 'the only active administrator cannot demote themself');

  const disabledUser = await call('PATCH', `/api/admin/users/${userId}`, {
    cookie: adminCookie,
    body: { active: false }
  });
  assert.equal(disabledUser.res.statusCode, 200);
  assert.equal(disabledUser.data.user.active, false);
  const revokedSession = await call('GET', '/api/workspace', { cookie: userCookie });
  assert.equal(revokedSession.res.statusCode, 401, 'disabling an account revokes its active sessions');

  const logout = await call('POST', '/api/auth/logout', { cookie: userCookie, body: {} });
  assert.equal(logout.res.statusCode, 200);
  const afterLogout = await call('GET', '/api/workspace', { cookie: userCookie });
  assert.equal(afterLogout.res.statusCode, 401, 'logout revokes the server-side session');

  let lastFailedLogin;
  for (let index = 0; index < 9; index += 1) {
    lastFailedLogin = await call('POST', '/api/auth/login', {
      body: { email: 'unknown@example.test', password: 'Wrong-Password-837!' },
      remoteAddress: `192.0.2.${25 + index}`
    });
  }
  assert.equal(lastFailedLogin.res.statusCode, 429, 'login attempts are throttled by account and client');
  assert.ok(adminId);
});
