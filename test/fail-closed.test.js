'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { resetPoolForTests } = require('../lib/database');
const handler = require('../api/[...path].js');

function responseObject() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    end(value) { this.body = String(value || ''); }
  };
}

async function call(url) {
  const res = responseObject();
  await handler({ method: 'GET', url, headers: { host: 'localhost:4173' }, socket: { encrypted: false } }, res);
  return { res, body: JSON.parse(res.body || '{}') };
}

test('data and session endpoints fail closed when PostgreSQL is not configured', async () => {
  const previous = process.env.DATABASE_URL;
  process.env.DATABASE_URL = '';
  resetPoolForTests();
  try {
    const workspace = await call('/api/workspace');
    assert.equal(workspace.res.statusCode, 503);
    assert.equal(workspace.body.code, 'service_not_configured');
    assert.equal(workspace.body.workspace, undefined, 'no workspace data is exposed on configuration failure');

    const session = await call('/api/auth/session');
    assert.equal(session.res.statusCode, 503);
    assert.equal(session.body.user, undefined);
    assert.match(session.res.headers['content-security-policy'], /default-src 'self'/);
    assert.equal(session.res.headers['x-robots-tag'], 'noindex, nofollow');
    assert.equal(session.res.headers['cache-control'], 'no-store');
  } finally {
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
    resetPoolForTests();
  }
});
