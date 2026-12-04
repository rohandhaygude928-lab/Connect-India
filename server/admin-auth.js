import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

const ADMIN_EMAIL = 'dkambresh@gmail.com';
const ADMIN_NAME = 'Ambresh';
const ADMIN_PHONE = '7483784428';
const ADMIN_VERIFICATION_ERROR = 'Verification failed: Name, Email, or Password is incorrect.';
const ADMIN_PASSWORD = process.env.CONNECT_INDIA_ADMIN_PASSWORD;
const COOKIE_NAME = 'connect_india_admin';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;
const MAX_BODY_BYTES = 4096;
const PORT = Number(process.env.ADMIN_AUTH_PORT || 5174);
const HOST = process.env.ADMIN_AUTH_HOST || '127.0.0.1';
const sessions = new Map();

function sendJson(response, status, payload, headers = {}) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

function sendNoContent(response, headers = {}) {
  response.writeHead(204, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  response.end();
}

async function readJsonBody(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('Invalid JSON request body.');
    error.statusCode = 400;
    throw error;
  }
}

function constantTimeEqual(left, right) {
  const leftDigest = createHash('sha256').update(left).digest();
  const rightDigest = createHash('sha256').update(right).digest();
  return timingSafeEqual(leftDigest, rightDigest);
}

function getCookieValue(request, name) {
  const cookie = request.headers.cookie;
  if (!cookie) return null;
  const pair = cookie.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`));
  return pair ? pair.slice(name.length + 1) : null;
}

function getSession(request) {
  const token = getCookieValue(request, COOKIE_NAME);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function cookieOptions(maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}

function setSessionCookie(token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

function isValidPassword(password) {
  return typeof ADMIN_PASSWORD === 'string'
    && ADMIN_PASSWORD.length > 0
    && typeof password === 'string'
    && constantTimeEqual(password, ADMIN_PASSWORD);
}

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');

  try {
    if (request.method === 'POST' && pathname === '/api/auth/admin/login') {
      if (!ADMIN_PASSWORD) {
        return sendJson(response, 503, {
          message: 'Admin authentication is not configured on the server.',
        });
      }

      if (!request.headers['content-type']?.includes('application/json')) {
        return sendJson(response, 415, { message: 'Expected a JSON request body.' });
      }

      const credentials = await readJsonBody(request);
      const name = typeof credentials.name === 'string' ? credentials.name.trim().toLowerCase() : '';
      const email = typeof credentials.email === 'string' ? credentials.email.trim().toLowerCase() : '';
      if (
        name !== ADMIN_NAME.toLowerCase()
        || email !== ADMIN_EMAIL
        || !isValidPassword(credentials.password)
      ) {
        return sendJson(response, 401, { message: ADMIN_VERIFICATION_ERROR });
      }

      const token = randomBytes(32).toString('hex');
      sessions.set(token, { email: ADMIN_EMAIL, expiresAt: Date.now() + SESSION_TTL_MS });
      return sendJson(response, 200, {
        user: { name: ADMIN_NAME, email: ADMIN_EMAIL, role: 'admin', phone: ADMIN_PHONE },
      }, {
        'Set-Cookie': setSessionCookie(token),
      });
    }

    if (request.method === 'GET' && pathname === '/api/auth/admin/session') {
      const session = getSession(request);
      if (!session || session.email !== ADMIN_EMAIL) {
        return sendNoContent(response);
      }
      return sendJson(response, 200, {
        user: { name: ADMIN_NAME, email: ADMIN_EMAIL, role: 'admin', phone: ADMIN_PHONE },
      });
    }

    if (request.method === 'POST' && pathname === '/api/auth/admin/logout') {
      const token = getCookieValue(request, COOKIE_NAME);
      if (token) sessions.delete(token);
      return sendNoContent(response, {
        'Set-Cookie': cookieOptions(0),
      });
    }

    return sendJson(response, 404, { message: 'Not found.' });
  } catch (error) {
    const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    const message = status === 500 ? 'Admin authentication request failed.' : error.message;
    if (status === 500) console.error('Admin authentication request failed.', error);
    return sendJson(response, status, { message });
  }
});

server.listen(PORT, HOST, () => {
  if (!ADMIN_PASSWORD) {
    console.warn('Admin login is disabled until CONNECT_INDIA_ADMIN_PASSWORD is set in the server environment.');
  }
  console.log(`CONNECT INDIA admin auth listening on http://${HOST}:${PORT}`);
});
