'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidEmail,
  isStrongPassword,
  hashPassword,
  verifyPassword,
  isSameOrigin,
  isSecureRequest,
  setSessionCookie,
  getSessionToken
} = require('../lib/security');

test('password and email validation use the server policy', async () => {
  assert.equal(isValidEmail(' Analyst@Example.test '), true);
  assert.equal(isValidEmail('analyst @example.test'), false);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isStrongPassword('Long-Password-837!'), true);
  assert.equal(isStrongPassword('short'), false);
  assert.equal(isStrongPassword('alllowercaseandlong'), false);
  const encoded = await hashPassword('Long-Password-837!');
  assert.equal(await verifyPassword('Long-Password-837!', encoded), true);
  assert.equal(await verifyPassword('Different-Password-837!', encoded), false);
  assert.doesNotMatch(encoded, /Long-Password-837!/);
});

test('production session cookies are secure, host-only, HTTP-only, and origin-bound', () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const req = {
      headers: {
        host: 'tracker.example.test',
        origin: 'https://tracker.example.test',
        'x-forwarded-host': 'tracker.example.test',
        'x-forwarded-proto': 'https'
      },
      socket: { encrypted: false }
    };
    assert.equal(isSameOrigin(req), true);
    assert.equal(isSecureRequest(req), true);
    const downgradedProxy = { ...req, headers: { ...req.headers, origin: 'http://tracker.example.test', 'x-forwarded-proto': 'http' } };
    assert.equal(isSecureRequest(downgradedProxy), true, 'production cookies remain secure even if a proxy header is downgraded');
    assert.equal(isSameOrigin(downgradedProxy), false, 'production state changes reject non-HTTPS origins');
    assert.equal(isSameOrigin({ ...req, headers: { ...req.headers, origin: 'https://attacker.example' } }), false);
    assert.equal(isSameOrigin({ ...req, headers: { ...req.headers, origin: undefined } }), false);

    const res = { headers: {}, setHeader(name, value) { this.headers[name.toLowerCase()] = value; } };
    setSessionCookie(req, res, 'random-session-token', 3600);
    const cookie = res.headers['set-cookie'];
    assert.match(cookie, /^__Host-actiontracker_session=/);
    assert.match(cookie, /; Path=\//);
    assert.match(cookie, /; HttpOnly/);
    assert.match(cookie, /; Secure/);
    assert.match(cookie, /; SameSite=Strict/);
    assert.equal(getSessionToken({ headers: { ...req.headers, cookie: cookie.split(';')[0] }, socket: req.socket }), 'random-session-token');
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});
