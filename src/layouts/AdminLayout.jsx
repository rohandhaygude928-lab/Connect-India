import { Link, Navigate, Outlet } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import { getDashboardPath, isAdminAccount, useAuth } from '../context/auth.js';

export default function AdminLayout() {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading" role="status">Checking your CONNECT INDIA session...</div>;
  if (!isAdminAccount(user)) return <Navigate to={getDashboardPath(user)} replace />;

  return (
    <div className="dashboard-shell">
      <Sidebar role="admin" />
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-search"><Search size={17} /><input aria-label="Search" placeholder="Search requests, organizations..." /></div>
          <div className="topbar-actions"><Link to="/admin/notifications" className="icon-button" aria-label="Notifications"><Bell size={19} /><span className="notification-dot" /></Link><Link to="/profile" className="dashboard-profile" aria-label="Open your profile"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><div><strong>{user.name} (Admin)</strong><small>{user.email}</small></div></Link></div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}
