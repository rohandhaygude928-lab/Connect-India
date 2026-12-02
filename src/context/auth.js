import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

export const ADMIN_EMAIL = 'dkambresh@gmail.com';

const roleNames = {
  admin: 'Admin',
  ngo: 'NGO',
  user: 'User',
  'normal user': 'User',
  volunteer: 'Volunteer',
};

export function normalizeRole(role) {
  if (typeof role !== 'string') return null;
  const key = role.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(roleNames, key) ? roleNames[key] : null;
}

export function hasRole(user, role) {
  const expectedRole = normalizeRole(role);
  if (!expectedRole || normalizeRole(user?.role) !== expectedRole) return false;
  return expectedRole !== 'Admin' || isAdminAccount(user);
}

export function isAdminAccount(user) {
  return normalizeRole(user?.role) === 'Admin'
    && typeof user?.name === 'string'
    && user.name.trim().toLowerCase() === 'ambresh'
    && typeof user?.email === 'string'
    && user.email.trim().toLowerCase() === ADMIN_EMAIL;
}

export function getDashboardPath(user) {
  switch (normalizeRole(user?.role)) {
    case 'Admin':
      return isAdminAccount(user) ? '/admin' : '/home';
    case 'NGO':
      return '/ngo';
    case 'User':
      return '/user';
    case 'Volunteer':
      return '/home';
    default:
      return '/';
  }
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
