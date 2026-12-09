'use strict';

const {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual
} = require('node:crypto');
const { promisify } = require('node:util');

const scryptAsync = promisify(scrypt);
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const SESSION_COOKIE = 'actiontracker_session';
const SECURE_SESSION_COOKIE = '__Host-actiontracker_session';

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidEmail(value) {
  const email = normalizeEmail(value);
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(value) {
  const password = String(value || '');
  if (password.length < 14 || password.length > 256) return false;
  const characterTypes = [/[a-z]/.test(password), /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  return characterTypes >= 3;
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scryptAsync(String(password), salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 64 * 1024 * 1024
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('base64url')}$${Buffer.from(derived).toString('base64url')}`;
}

async function verifyPassword(password, encoded) {
  try {
    const [scheme, n, r, p, saltText, hashText] = String(encoded || '').split('$');
    if (scheme !== 'scrypt' || !saltText || !hashText) return false;
    const expected = Buffer.from(hashText, 'base64url');
    const actual = Buffer.from(await scryptAsync(String(password), Buffer.from(saltText, 'base64url'), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: 64 * 1024 * 1024
    }));
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch (error) {
    return false;
  }
}

function sha256(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

function randomSessionToken() {
  return randomBytes(32).toString('base64url');
}

function parseCookies(header = '') {
  const cookies = Object.create(null);
  for (const part of String(header).split(';')) {
    const separator = part.indexOf('=');
    if (separator < 1) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    try { cookies[key] = decodeURIComponent(value); } catch (error) { cookies[key] = value; }
  }
  return cookies;
}

function isSecureRequest(req) {
  if (process.env.NODE_ENV === 'production') return true;
  const forwarded = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (forwarded) return forwarded === 'https';
  return Boolean(req.socket?.encrypted);
}

function sessionCookieName(req) {
  return isSecureRequest(req) ? SECURE_SESSION_COOKIE : SESSION_COOKIE;
}

function setSessionCookie(req, res, token, maxAge = SESSION_TTL_SECONDS) {
  const secure = isSecureRequest(req);
  const name = secure ? SECURE_SESSION_COOKIE : SESSION_COOKIE;
  const attributes = [`${name}=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAge}`];
  if (secure) attributes.push('Secure');
  res.setHeader('Set-Cookie', attributes.join('; '));
}

function clearSessionCookie(req, res) {
  const secure = isSecureRequest(req);
  const currentName = secure ? SECURE_SESSION_COOKIE : SESSION_COOKIE;
  const expired = name => `${name}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`;
  res.setHeader('Set-Cookie', [expired(currentName), expired(secure ? SESSION_COOKIE : SECURE_SESSION_COOKIE)]);
}

function getSessionToken(req) {
  const cookies = parseCookies(req.headers?.cookie || '');
  return cookies[sessionCookieName(req)] || '';
}

function isSameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return false;
  try {
    const originUrl = new URL(origin);
    const forwardedHost = String(req.headers?.['x-forwarded-host'] || req.headers?.host || '').split(',')[0].trim().toLowerCase();
    const forwardedProto = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    const expectedProto = process.env.NODE_ENV === 'production' ? 'https' : (forwardedProto || (req.socket?.encrypted ? 'https' : 'http'));
    return originUrl.host.toLowerCase() === forwardedHost && originUrl.protocol === `${expectedProto}:`;
  } catch (error) {
    return false;
  }
}

function setSecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
  res.setHeader('Cache-Control', 'no-store');
  if (isSecureRequest(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}

function clientIp(req) {
  const forwarded = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket?.remoteAddress || 'unknown';
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.display_name,
    role: user.role,
    active: user.active,
    mustChangePassword: user.must_change_password,
    createdAt: user.created_at
  };
}

module.exports = {
  SESSION_TTL_SECONDS,
  normalizeEmail,
  isValidEmail,
  isStrongPassword,
  hashPassword,
  verifyPassword,
  sha256,
  randomSessionToken,
  parseCookies,
  isSecureRequest,
  setSessionCookie,
  clearSessionCookie,
  getSessionToken,
  isSameOrigin,
  setSecurityHeaders,
  clientIp,
  publicUser
};
