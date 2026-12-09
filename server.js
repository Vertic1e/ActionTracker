'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

function loadLocalEnvironment() {
  const root = __dirname;
  for (const file of ['.env.local', '.env']) {
    const location = path.join(root, file);
    if (!fs.existsSync(location)) continue;
    for (const rawLine of fs.readFileSync(location, 'utf8').split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!match || Object.prototype.hasOwnProperty.call(process.env, match[1])) continue;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  }
}

loadLocalEnvironment();
const { setSecurityHeaders } = require('./lib/security');
const apiHandler = require('./api/[...path].js');
const root = __dirname;
const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']]
]);
const MAX_BODY_BYTES = 1024 * 1024;

function sendError(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ error: message }));
}

async function readJsonBody(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > MAX_BODY_BYTES) throw Object.assign(new Error('Request body is too large.'), { statusCode: 413 });
    chunks.push(chunk);
  }
  if (!length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch (error) { throw Object.assign(new Error('Request body must be valid JSON.'), { statusCode: 400 }); }
}

async function handleRequest(req, res) {
  setSecurityHeaders(req, res);
  const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (requestUrl.pathname.startsWith('/api/')) {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(String(req.method).toUpperCase())) {
      if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
        return sendError(res, 415, 'Send this request as JSON.');
      }
      try { req.body = await readJsonBody(req); }
      catch (error) { return sendError(res, error.statusCode || 400, error.message); }
    }
    return apiHandler(req, res);
  }

  const entry = publicFiles.get(requestUrl.pathname);
  if (!entry || requestUrl.search) return sendError(res, 404, 'Not found.');
  const [filename, contentType] = entry;
  try {
    const content = await fs.promises.readFile(path.join(root, filename));
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Length', content.length);
    res.end(content);
  } catch (error) {
    sendError(res, 500, 'Unable to serve the application.');
  }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch(error => {
    console.error('ActionTracker request failed:', error.message);
    if (!res.headersSent) sendError(res, 500, 'The request could not be completed.');
    else res.destroy();
  });
});

const port = Number(process.env.PORT) || 4173;
server.listen(port, '0.0.0.0', () => {
  console.log(`ActionTracker listening on 0.0.0.0:${port}`);
  if (!process.env.DATABASE_URL) console.warn('DATABASE_URL is not configured; authentication and data APIs will fail closed.');
  if (!process.env.BOOTSTRAP_ADMIN_EMAIL || !process.env.BOOTSTRAP_ADMIN_PASSWORD) console.warn('Bootstrap administrator is not configured. Set the required secrets before sign-in.');
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
