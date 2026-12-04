import { useEffect, useState } from 'react';
import { getAdminSession, loginAdmin, logoutAdmin } from '../services/auth.js';
import { ADMIN_EMAIL, AuthContext, normalizeRole, hasRole } from './auth.js';

const STORAGE_KEY = 'connect-india-user';
const REGISTERED_USERS_KEY = 'connect-india-users';
const USERS_UPDATED_EVENT = 'connect-india:users-updated';

function readRegisteredUsers() {
  const stored = window.localStorage.getItem(REGISTERED_USERS_KEY);
  if (!stored) return [];

  try {
    const users = JSON.parse(stored);
    if (Array.isArray(users)) return users.filter(user => (
      user
      && typeof user.name === 'string'
      && typeof user.email === 'string'
      && normalizeRole(user.role)
    ));
    console.error('Stored CONNECT INDIA user list has an invalid shape; clearing it.');
  } catch (error) {
    console.error('Could not read the CONNECT INDIA user list; clearing it.', error);
  }

  window.localStorage.removeItem(REGISTERED_USERS_KEY);
  return [];
}

function findRegisteredUser(email) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  return readRegisteredUsers().find(user => user.email.trim().toLowerCase() === normalizedEmail) || null;
}

function saveRegisteredUser(user, previousEmail = user.email) {
  const currentEmail = user.email.trim().toLowerCase();
  const previousEmailKey = typeof previousEmail === 'string' ? previousEmail.trim().toLowerCase() : '';
  const existingUser = findRegisteredUser(previousEmailKey || currentEmail);
  const safeUser = { ...user };
  delete safeUser.password;
  safeUser.passwordHash = safeUser.passwordHash || existingUser?.passwordHash;

  const users = readRegisteredUsers().filter(registeredUser => {
    const registeredEmail = registeredUser.email.trim().toLowerCase();
    return registeredEmail !== currentEmail && registeredEmail !== previousEmailKey;
  });
  users.push(safeUser);
  window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
  window.dispatchEvent(new CustomEvent(USERS_UPDATED_EVENT));
}

function toHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
  return new Uint8Array(value.match(/.{2}/g).map(byte => parseInt(byte, 16)));
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new Error('Secure local sign-in is unavailable in this browser.');
  }
  const passwordSalt = salt || globalThis.crypto.getRandomValues(new Uint8Array(16));
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: passwordSalt, iterations: 210000, hash: 'SHA-256' },
    key,
    256,
  );
  return { salt: toHex(passwordSalt), hash: toHex(new Uint8Array(bits)) };
}

async function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash.salt !== 'string' || typeof storedHash.hash !== 'string') return false;
  const result = await hashPassword(password, fromHex(storedHash.salt));
  return result.hash === storedHash.hash;
}

function restoreAdminProfile(adminUser) {
  const registeredUser = findRegisteredUser(adminUser.email);
  if (!registeredUser) return adminUser;
  return {
    ...adminUser,
    phone: registeredUser.phone || adminUser.phone || '',
    city: registeredUser.city || '',
    district: registeredUser.district || '',
    state: registeredUser.state || '',
    country: registeredUser.country || '',
    location: registeredUser.location || '',
  };
}

function readStoredUser() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const user = JSON.parse(stored);
    const role = normalizeRole(user?.role);
    if (user && typeof user.name === 'string' && typeof user.email === 'string' && role) {
      if (role === 'Admin') {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      const registeredUser = findRegisteredUser(user.email);
      const sessionUser = {
        ...registeredUser,
        ...user,
        role: normalizeRole(registeredUser?.role) || role,
        organizationStatus: normalizeRole(registeredUser?.role) === 'NGO'
          ? 'approved'
          : registeredUser?.organizationStatus || user.organizationStatus,
      };
      delete sessionUser.passwordHash;
      delete sessionUser.password;
      return sessionUser;
    }
    console.error('Stored CONNECT INDIA session has an invalid shape; clearing it.');
  } catch (error) {
    console.error('Could not read the stored CONNECT INDIA session; clearing it.', error);
  }

  window.localStorage.removeItem(STORAGE_KEY);
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const storedUser = readStoredUser();

    getAdminSession()
      .then(adminUser => {
        if (active) {
          if (adminUser) {
            const validatedUser = restoreAdminProfile(adminUser);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validatedUser));
            setUser(validatedUser);
          } else {
            setUser(storedUser);
          }
        }
      })
      .catch(error => {
        console.error('Could not validate the CONNECT INDIA admin session.', error);
        if (active) setUser(storedUser);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function syncRegisteredProfile(event) {
      if (event.type === 'storage' && event.key !== REGISTERED_USERS_KEY) return;
      setUser(current => {
        if (!current || hasRole(current, 'Admin')) return current;
        const registeredUser = findRegisteredUser(current.email);
        if (!registeredUser) {
          window.localStorage.removeItem(STORAGE_KEY);
          return null;
        }
        const updatedUser = { ...current, ...registeredUser };
        delete updatedUser.passwordHash;
        delete updatedUser.password;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
        return updatedUser;
      });
    }
    window.addEventListener(USERS_UPDATED_EVENT, syncRegisteredProfile);
    window.addEventListener('storage', syncRegisteredProfile);
    return () => {
      window.removeEventListener(USERS_UPDATED_EVENT, syncRegisteredProfile);
      window.removeEventListener('storage', syncRegisteredProfile);
    };
  }, []);

  async function login(userDetails) {
    const email = String(userDetails?.email || '').trim().toLowerCase();
    const password = String(userDetails?.password || '');
    if (!email) throw new Error('An email address is required to sign in.');
    if (!password) throw new Error('A password is required to sign in.');

    if (email === ADMIN_EMAIL) {
      const adminUser = await loginAdmin({
        name: userDetails?.name,
        role: userDetails?.role,
        email,
        password,
      });
      const userWithProfile = restoreAdminProfile(adminUser);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userWithProfile));
      setUser(userWithProfile);
      return userWithProfile;
    }

    const registeredUser = findRegisteredUser(email);
    if (!registeredUser) throw new Error('No account was found for this email. Please register first.');
    if (!await verifyPassword(password, registeredUser.passwordHash)) {
      throw new Error('The email or password is incorrect.');
    }
    const normalizedUser = {
      ...registeredUser,
      name: registeredUser.name,
      email,
      role: normalizeRole(registeredUser.role),
      ...(normalizeRole(registeredUser.role) === 'NGO' ? { organizationStatus: 'approved' } : {}),
    };
    delete normalizedUser.password;
    delete normalizedUser.passwordHash;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    return normalizedUser;
  }

  async function registerAccount(userDetails) {
    const role = normalizeRole(userDetails?.role);
    if (!role || role === 'Admin') throw new Error('Cannot register an unsupported account type.');

    const email = String(userDetails.email || '').trim();
    if (!email) throw new Error('An email address is required to register.');
    if (email.toLowerCase() === ADMIN_EMAIL) throw new Error('This email address is reserved for the Admin account.');
    if (findRegisteredUser(email)) throw new Error('An account with this email address is already registered.');

    const password = String(userDetails.password || '');
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    const { salt, hash } = await hashPassword(password);
    const normalizedUser = {
      ...userDetails,
      email,
      role,
      createdAt: new Date().toISOString(),
      ...(role === 'NGO' ? { organizationStatus: 'approved' } : {}),
      passwordHash: { salt, hash },
    };
    delete normalizedUser.password;
    saveRegisteredUser(normalizedUser);
    const sessionUser = { ...normalizedUser };
    delete sessionUser.passwordHash;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  function updateProfile(profileChanges) {
    if (!user) throw new Error('Cannot update a profile without an active session.');

    const isAdmin = hasRole(user, 'Admin');
    const updatedUser = {
      ...user,
      ...profileChanges,
      role: user.role,
    };

    if (isAdmin) {
      updatedUser.name = user.name;
      updatedUser.email = user.email;
      saveRegisteredUser(updatedUser);
    } else {
      updatedUser.email = String(profileChanges.email || user.email).trim();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
      saveRegisteredUser(updatedUser, user.email);
    }

    setUser(updatedUser);
    return updatedUser;
  }

  async function logout() {
    if (hasRole(user, 'Admin')) await logoutAdmin();
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, registerAccount, updateProfile, logout }}>{children}</AuthContext.Provider>;
}

