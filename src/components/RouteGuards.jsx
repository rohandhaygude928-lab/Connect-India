import { Navigate, Outlet } from 'react-router-dom';
import { getDashboardPath, hasRole, useAuth } from '../context/auth.js';

export function RequireAuth() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Navigate to="/" replace />;
}

export function RequireRole({ role }) {
  const { user } = useAuth();
  return hasRole(user, role) ? <Outlet /> : <Navigate to={getDashboardPath(user)} replace />;
}

export function RequireRoles({ roles }) {
  const { user } = useAuth();
  return roles.some(role => hasRole(user, role))
    ? <Outlet />
    : <Navigate to={getDashboardPath(user)} replace />;
}

export function RequireContributorAccess() {
  const { user } = useAuth();
  if (hasRole(user, 'User') || hasRole(user, 'Volunteer')) return <Outlet />;
  if (hasRole(user, 'NGO')) return <Outlet />;
  return <Navigate to={getDashboardPath(user)} replace />;
}
