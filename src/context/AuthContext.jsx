import { useEffect, useState } from 'react';
import { getAdminSession, loginAdmin, logoutAdmin } from '../services/auth.js';
import { AuthContext, normalizeRole, hasRole } from './auth.js';

const STORAGE_KEY = 'connect-india-user';

function readStoredUser() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const user = JSON.parse(stored);
    const role = normalizeRole(user?.role);
    if (user && typeof user.name === 'string' && typeof user.email === 'string' && role) {
      if (role === 'Admin') {
        window.localStorage.removeItem(STORAGE_KEY);
        console.error('Stored Admin roles are not trusted; validate the server session instead.');
        return null;
      }
      return { ...user, role };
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
        if (active) setUser(adminUser || storedUser);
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
      window.localStorage.removeItem(STORAGE_KEY);
      setUser(adminUser);
      return adminUser;
    }

    const normalizedUser = {
      name: userDetails.name,
      email: userDetails.email,
      role,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    return normalizedUser;
  }

  async function logout() {
    if (hasRole(user, 'Admin')) await logoutAdmin();
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

