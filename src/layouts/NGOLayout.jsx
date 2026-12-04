import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import { useAuth } from '../context/auth.js';

export default function NGOLayout() {
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState('');
  const navigate = useNavigate();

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
    <div className="dashboard-shell">
      <Sidebar role="ngo" />
      <div className="dashboard-main">
        <header className="dashboard-topbar"><h3>NGO Operations</h3><div className="topbar-actions"><button className="icon-button" aria-label="Notifications"><Bell size={19} /></button><Link to="/profile" className="dashboard-profile" aria-label="Open your profile"><div className="avatar ngo-avatar">{user?.name?.charAt(0).toUpperCase() || 'N'}</div><div><strong>{user?.name}</strong><small>{user?.role}</small></div></Link><button className="btn btn-ghost dashboard-logout" type="button" onClick={handleLogout}><LogOut size={15} /> Logout</button></div></header>
        {logoutError && <p className="auth-error dashboard-logout-error" role="alert">{logoutError}</p>}
        <Outlet />
      </div>
    </div>
  );
}
