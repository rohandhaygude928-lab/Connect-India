import { createHmac, timingSafeEqual } from 'node:crypto';

const ADMIN_EMAIL = 'dkambresh@gmail.com';
const ADMIN_NAME = 'Ambresh';
const ADMIN_PHONE = '7483784428';
const ADMIN_VERIFICATION_ERROR = 'Verification failed: Name, Email, or Password is incorrect.';
const COOKIE_NAME = 'connect_india_admin';
const SESSION_TTL_SECONDS = 8 * 60 * 60;

function sendJson(response, status, payload, headers = {}) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value);
  response.status(status).json(payload);
}

function sendNoContent(response, headers = {}) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value);
  response.status(204).end();
}

function signature(value, secret) {
  return createHmac('sha256', secret).update(value).digest('base64url');
}

function secureEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function createSessionToken(secret) {
  const payload = Buffer.from(JSON.stringify({
    email: ADMIN_EMAIL,
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
  })).toString('base64url');
  return `${payload}.${signature(payload, secret)}`;
}

function readSessionToken(request, secret) {
  const cookieHeader = request.headers.cookie || '';
  const cookie = cookieHeader.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return null;

  const token = cookie.slice(COOKIE_NAME.length + 1);
  const separator = token.lastIndexOf('.');
  if (separator < 1) return null;

  const payload = token.slice(0, separator);
  const providedSignature = token.slice(separator + 1);
  if (!secureEqual(providedSignature, signature(payload, secret))) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.email !== ADMIN_EMAIL || !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now()) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function sessionCookie(value, maxAge, request) {
  const secure = process.env.NODE_ENV === 'production' || request.headers['x-forwarded-proto'] === 'https'
    ? '; Secure'
    : '';
  return `${COOKIE_NAME}=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}

function getCredentials(request) {
  if (request.body && typeof request.body === 'object') return request.body;
  if (typeof request.body === 'string') {
    try {
      return JSON.parse(request.body);
    } catch {
      return null;
    }
  }
  return null;
}

export default function adminAuth(request, response) {
  const action = request.query?.action;
  const adminPassword = process.env.CONNECT_INDIA_ADMIN_PASSWORD;
  const sessionSecret = process.env.CONNECT_INDIA_ADMIN_SESSION_SECRET;

  if (!adminPassword || !sessionSecret) {
    return sendJson(response, 503, {
      message: 'Admin authentication is not configured on the server.',
    });
  }

  if (action === 'login' && request.method === 'POST') {
    const credentials = getCredentials(request);
    const name = typeof credentials?.name === 'string' ? credentials.name.trim().toLowerCase() : '';
    const email = typeof credentials?.email === 'string' ? credentials.email.trim().toLowerCase() : '';
    const password = credentials?.password;

    if (
      name !== ADMIN_NAME.toLowerCase()
      || email !== ADMIN_EMAIL
      || typeof password !== 'string'
      || !secureEqual(password, adminPassword)
    ) {
      return sendJson(response, 401, { message: ADMIN_VERIFICATION_ERROR });
    }

    return sendJson(response, 200, {
      user: { name: ADMIN_NAME, email: ADMIN_EMAIL, role: 'admin', phone: ADMIN_PHONE },
    }, {
      'Set-Cookie': sessionCookie(createSessionToken(sessionSecret), SESSION_TTL_SECONDS, request),
    });
  }

  if (action === 'session' && request.method === 'GET') {
    if (!readSessionToken(request, sessionSecret)) return sendNoContent(response);
    return sendJson(response, 200, {
      user: { name: ADMIN_NAME, email: ADMIN_EMAIL, role: 'admin', phone: ADMIN_PHONE },
    });
  }

  if (action === 'logout' && request.method === 'POST') {
    return sendNoContent(response, {
      'Set-Cookie': sessionCookie('', 0, request),
    });
  }

  if (['login', 'session', 'logout'].includes(action)) {
    response.setHeader('Allow', action === 'session' ? 'GET' : 'POST');
    return sendJson(response, 405, { message: 'Method not allowed.' });
  }

  return sendJson(response, 404, { message: 'Not found.' });
}
