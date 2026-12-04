import { useEffect, useState } from 'react';
import { getAdminSession, loginAdmin, logoutAdmin } from '../services/auth.js';
import { AuthContext, normalizeRole, hasRole } from './auth.js';

const STORAGE_KEY = 'connect-india-user';
const REGISTERED_USERS_KEY = 'connect-india-users';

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
  const safeUser = { ...user };
  delete safeUser.password;

  const users = readRegisteredUsers().filter(registeredUser => {
    const registeredEmail = registeredUser.email.trim().toLowerCase();
    return registeredEmail !== currentEmail && registeredEmail !== previousEmailKey;
  });
  users.push(safeUser);
  window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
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
      return { ...findRegisteredUser(user.email), ...user, role };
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

  async function login(userDetails) {
    const role = normalizeRole(userDetails?.role);
    if (!role) throw new Error('Cannot create a session with an unsupported role.');

    if (role === 'Admin') {
      const adminUser = await loginAdmin({
        name: userDetails.name,
        email: userDetails.email,
        password: userDetails.password,
      });
      const userWithProfile = restoreAdminProfile(adminUser);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userWithProfile));
      setUser(userWithProfile);
      return userWithProfile;
    }

    const email = String(userDetails.email || '').trim();
    const registeredUser = findRegisteredUser(email);
    const normalizedUser = {
      ...registeredUser,
      ...userDetails,
      name: registeredUser?.name || userDetails.name,
      email,
      role,
    };
    delete normalizedUser.password;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedUser));
    saveRegisteredUser(normalizedUser);
    setUser(normalizedUser);
    return normalizedUser;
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

  return <AuthContext.Provider value={{ user, loading, login, updateProfile, logout }}>{children}</AuthContext.Provider>;
}

