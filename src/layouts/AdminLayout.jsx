import { useState } from 'react';
import { Link, Navigate, Outlet } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import { getDashboardPath, isAdminAccount, useAuth } from '../context/auth.js';

export default function AdminLayout() {
  const [query, setQuery] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  if (loading) return <div className="auth-loading" role="status">Checking your CONNECT INDIA session...</div>;
  if (!isAdminAccount(user)) return <Navigate to={getDashboardPath(user)} replace />;

  async function handleLogout() {
    setLogoutError('');
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to log out.');
    }
  }

  return (
    <div className="dashboard-shell admin-aura-frame">
      <Sidebar role="admin" />
      <div className="dashboard-main">
        <header className="dashboard-topbar admin-dashboard-topbar">
          <form className="dashboard-search" role="search" onSubmit={event => {
            event.preventDefault();
            navigate(`/admin/requests?q=${encodeURIComponent(query.trim())}`);
          }}><Search size={17} /><input aria-label="Search requests" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search requests, organizations..." /><button className="sr-only" type="submit">Search</button></form>
          <div className="topbar-actions"><Link to="/admin/notifications" className="icon-button" aria-label="Notifications"><Bell size={19} /><span className="notification-dot" /></Link><Link to="/profile" className="dashboard-profile" aria-label="Open your profile"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><div><strong>{user.name} (Admin)</strong><small>{user.email}</small></div></Link><button className="btn btn-ghost dashboard-logout" type="button" onClick={handleLogout}><LogOut size={15} /> Logout</button></div>
        </header>
        {logoutError && <p className="auth-error dashboard-logout-error" role="alert">{logoutError}</p>}
        <Outlet />
      </div>
    </div>
  );
}
