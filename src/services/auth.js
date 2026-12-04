import { ADMIN_EMAIL, normalizeRole } from '../context/auth.js';

const ADMIN_NAME = 'Ambresh';
const ADMIN_PHONE = '7483784428';
const ADMIN_VERIFICATION_ERROR = 'Verification failed: Name, Email, or Password is incorrect.';

async function readResponse(response, fallbackMessage) {
  const body = await response.text();
  let payload = null;
  if (body) {
    try {
      payload = JSON.parse(body);
    } catch {
      if (response.ok) throw new Error('The admin authentication service returned an invalid response.');
    }
  }
  if (!response.ok) {
    throw new Error(payload?.message || fallbackMessage);
  }
  return payload;
}

function validateAdminUser(user) {
  if (
    user?.name !== ADMIN_NAME
    || normalizeRole(user?.role) !== 'Admin'
    || typeof user.email !== 'string'
    || user.email.trim().toLowerCase() !== ADMIN_EMAIL
    || user.phone !== ADMIN_PHONE
  ) {
    throw new Error('The admin authentication service returned an invalid account.');
  }
  return { name: ADMIN_NAME, email: ADMIN_EMAIL, role: 'admin', phone: ADMIN_PHONE };
}

export async function loginAdmin({ name, email, password }) {
  const normalizedPassword = typeof password === 'string' ? password.trim() : '';
  if (
    typeof name !== 'string'
    || name.trim().toLowerCase() !== ADMIN_NAME.toLowerCase()
    || typeof email !== 'string'
    || email.trim().toLowerCase() !== ADMIN_EMAIL
    || normalizedPassword.length === 0
  ) {
    throw new Error(ADMIN_VERIFICATION_ERROR);
  }

  let response;
  try {
    response = await fetch('/api/auth/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: normalizedPassword }),
    });
  } catch {
    throw new Error('Admin authentication service is unavailable. Start the local auth server and try again.');
  }
  const payload = await readResponse(response, ADMIN_VERIFICATION_ERROR);
  return validateAdminUser(payload?.user);
}

export async function getAdminSession() {
  let response;
  try {
    response = await fetch('/api/auth/admin/session', { credentials: 'same-origin' });
  } catch {
    throw new Error('Could not reach the admin authentication service.');
  }
  if (response.status === 204 || response.status === 401) return null;
  const payload = await readResponse(response, 'Could not validate the admin session.');
  return validateAdminUser(payload?.user);
}

export async function logoutAdmin() {
  let response;
  try {
    response = await fetch('/api/auth/admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
  } catch {
    throw new Error('Could not reach the admin authentication service. You are still signed in.');
  }
  await readResponse(response, 'Could not end the admin session. You are still signed in.');
}
