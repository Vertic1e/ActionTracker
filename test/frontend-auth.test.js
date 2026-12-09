'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const { newDb } = require('pg-mem');
const { setPoolForTests, resetPoolForTests } = require('../lib/database');
const apiHandler = require('../api/[...path].js');

const ADMIN_EMAIL = 'admin-ui@example.test';
const ADMIN_PASSWORD = 'Temporary-Admin-UI-837!';
const ADMIN_NEW_PASSWORD = 'Changed-Admin-UI-294!';
const USER_EMAIL = 'analyst-ui@example.test';
const USER_PASSWORD = 'Temporary-User-UI-837!';
const USER_NEW_PASSWORD = 'Changed-User-UI-294!';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitFor(condition, label) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (condition()) return;
    await sleep(20);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

test('browser authentication flow and admin/user feature access', async t => {
  const prior = {
    nodeEnv: process.env.NODE_ENV,
    adminEmail: process.env.BOOTSTRAP_ADMIN_EMAIL,
    adminPassword: process.env.BOOTSTRAP_ADMIN_PASSWORD
  };
  process.env.NODE_ENV = 'test';
  process.env.BOOTSTRAP_ADMIN_EMAIL = ADMIN_EMAIL;
  process.env.BOOTSTRAP_ADMIN_PASSWORD = ADMIN_PASSWORD;
  const memoryDb = newDb({ autoCreateForeignKeyIndices: true });
  const { Pool } = memoryDb.adapters.createPg();
  const pool = new Pool();
  setPoolForTests(pool);
  t.after(async () => {
    await pool.end();
    resetPoolForTests();
    if (prior.nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prior.nodeEnv;
    if (prior.adminEmail === undefined) delete process.env.BOOTSTRAP_ADMIN_EMAIL;
    else process.env.BOOTSTRAP_ADMIN_EMAIL = prior.adminEmail;
    if (prior.adminPassword === undefined) delete process.env.BOOTSTRAP_ADMIN_PASSWORD;
    else process.env.BOOTSTRAP_ADMIN_PASSWORD = prior.adminPassword;
  });

  const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
  const appScript = fs.readFileSync(require.resolve('../app.js'), 'utf8');
  let sessionCookie = '';
  const dom = new JSDOM(html, {
    url: 'http://localhost:4173/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
      window.fetch = async (url, options = {}) => {
        const target = new URL(url, window.location.href);
        const headers = { host: target.host, origin: window.location.origin };
        for (const [key, value] of Object.entries(options.headers || {})) headers[key.toLowerCase()] = value;
        if (sessionCookie) headers.cookie = sessionCookie;
        const req = {
          url: target.pathname,
          method: options.method || 'GET',
          headers,
          body: options.body ? JSON.parse(options.body) : undefined,
          socket: { remoteAddress: '127.0.0.1', encrypted: false }
        };
        const res = {
          statusCode: 200,
          headers: {},
          body: '',
          setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
          end(value) { this.body = String(value || ''); }
        };
        await apiHandler(req, res);
        const cookies = res.headers['set-cookie'];
        if (cookies) {
          for (const cookie of Array.isArray(cookies) ? cookies : [cookies]) {
            sessionCookie = /Max-Age=0/i.test(cookie) ? '' : cookie.split(';')[0];
          }
        }
        return {
          ok: res.statusCode >= 200 && res.statusCode < 300,
          status: res.statusCode,
          json: async () => JSON.parse(res.body || '{}')
        };
      };
    }
  });
  t.after(() => dom.window.close());

  const { document, Event } = dom.window;
  dom.window.eval(appScript);
  await waitFor(() => document.querySelector('#login-form'), 'unauthenticated sign-in screen');

  document.querySelector('#login-email').value = ADMIN_EMAIL;
  document.querySelector('#login-password').value = ADMIN_PASSWORD;
  document.querySelector('#login-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => document.querySelector('#password-change-form'), 'mandatory admin password rotation');
  document.querySelector('#current-password').value = ADMIN_PASSWORD;
  document.querySelector('#new-password').value = ADMIN_NEW_PASSWORD;
  document.querySelector('#confirm-password').value = ADMIN_NEW_PASSWORD;
  document.querySelector('#password-change-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => !document.querySelector('#app-shell').classList.contains('is-hidden'), 'authenticated admin workspace');

  document.querySelector('[data-page="projects"]').click();
  document.querySelector('[data-action="add-project"]').click();
  document.querySelector('#project-name').value = 'Browser-authenticated project';
  document.querySelector('#project-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => document.querySelector('.project-card h2')?.textContent === 'Browser-authenticated project', 'server-saved project');
  document.querySelector('[data-action="project-view"][data-view="gantt"]').click();
  assert.ok(document.querySelector('.gantt-row.is-project'), 'project Gantt is available after server save');

  document.querySelector('[data-page="users"]').click();
  document.querySelector('[data-action="add-user"]').click();
  document.querySelector('#account-name').value = 'UI Security Analyst';
  document.querySelector('#account-email').value = USER_EMAIL;
  document.querySelector('#account-password').value = USER_PASSWORD;
  document.querySelector('#user-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => document.querySelector('#page-content').textContent.includes(USER_EMAIL), 'new account in server-backed user list');

  document.querySelector('[data-action="logout"]').click();
  await waitFor(() => document.querySelector('#login-form'), 'admin logout');
  assert.equal(document.querySelector('#page-content').textContent.trim(), '', 'sign-out removes cached private workspace markup');
  assert.equal(document.querySelector('#sidebar-user-name').textContent, '', 'sign-out clears the prior account identity');
  document.querySelector('#login-email').value = USER_EMAIL;
  document.querySelector('#login-password').value = USER_PASSWORD;
  document.querySelector('#login-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => document.querySelector('#password-change-form'), 'mandatory normal-user password rotation');
  document.querySelector('#current-password').value = USER_PASSWORD;
  document.querySelector('#new-password').value = USER_NEW_PASSWORD;
  document.querySelector('#confirm-password').value = USER_NEW_PASSWORD;
  document.querySelector('#password-change-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => !document.querySelector('#app-shell').classList.contains('is-hidden'), 'authenticated normal-user workspace');

  assert.ok(document.querySelector('#admin-nav').classList.contains('is-hidden'), 'normal user does not receive admin navigation');
  document.querySelector('[data-page="projects"]').click();
  assert.equal(document.querySelector('[data-action="add-project"]'), null, 'normal user cannot create or manage projects');
  document.querySelector('[data-page="inventory"]').click();
  assert.equal(document.querySelector('[data-action="add-asset"]'), null, 'normal user cannot edit inventory');
  document.querySelector('[data-page="users"]').click();
  assert.equal(document.querySelector('#breadcrumb-current').textContent, 'Inventory', 'client-side admin navigation is rejected for a normal user');

  document.querySelector('[data-page="invites"]').click();
  await waitFor(() => document.querySelector('#invite-form'), 'invitation management page');
  document.querySelector('#invite-email').value = 'invitee-ui@example.test';
  document.querySelector('#invite-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => document.querySelector('#created-invite-link'), 'copyable one-time invitation link');
  const invitationLink = new URL(document.querySelector('#created-invite-link').value);
  assert.ok(invitationLink.hash.startsWith('#invite='), 'invitation secret is carried in the URL fragment');
  assert.match(document.querySelector('#page-content').textContent, /expires in seven days/i);

  let inviteeCookie = '';
  const inviteDom = new JSDOM(html, {
    url: invitationLink.href,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
      window.fetch = async (url, options = {}) => {
        const target = new URL(url, window.location.href);
        const headers = { host: target.host, origin: window.location.origin };
        for (const [key, value] of Object.entries(options.headers || {})) headers[key.toLowerCase()] = value;
        if (inviteeCookie) headers.cookie = inviteeCookie;
        const req = {
          url: target.pathname,
          method: options.method || 'GET',
          headers,
          body: options.body ? JSON.parse(options.body) : undefined,
          socket: { remoteAddress: '127.0.0.1', encrypted: false }
        };
        const res = {
          statusCode: 200,
          headers: {},
          body: '',
          setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
          end(value) { this.body = String(value || ''); }
        };
        await apiHandler(req, res);
        const cookies = res.headers['set-cookie'];
        if (cookies) {
          for (const cookie of Array.isArray(cookies) ? cookies : [cookies]) {
            inviteeCookie = /Max-Age=0/i.test(cookie) ? '' : cookie.split(';')[0];
          }
        }
        return {
          ok: res.statusCode >= 200 && res.statusCode < 300,
          status: res.statusCode,
          json: async () => JSON.parse(res.body || '{}')
        };
      };
    }
  });
  t.after(() => inviteDom.window.close());
  inviteDom.window.eval(appScript);
  const inviteeDocument = inviteDom.window.document;
  await waitFor(() => inviteeDocument.querySelector('#invite-accept-form'), 'public invitation acceptance page');
  assert.equal(inviteeDocument.querySelector('#invite-accept-form').textContent.includes('Join workspace'), true);
  inviteeDocument.querySelector('#invite-name').value = 'Invited UI Collaborator';
  inviteeDocument.querySelector('#invite-password').value = 'Invite-UI-Password-493!';
  inviteeDocument.querySelector('#invite-password-confirm').value = 'Invite-UI-Password-493!';
  inviteeDocument.querySelector('#invite-accept-form').dispatchEvent(new inviteDom.window.Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => !inviteeDocument.querySelector('#app-shell').classList.contains('is-hidden'), 'invited user authenticated workspace');
  assert.equal(inviteeDocument.querySelector('#topbar-role').textContent, 'USER', 'invitation accepts only a normal-user role');
  inviteeDocument.querySelector('[data-page="projects"]').click();
  assert.equal(inviteeDocument.querySelector('.project-card h2')?.textContent, 'Browser-authenticated project', 'invited collaborator joins the existing shared workspace');

  const saved = await (await dom.window.fetch('/api/workspace')).json();
  assert.equal(saved.workspace.projects[0].name, 'Browser-authenticated project', 'browser changes persist through the authenticated API');
});
