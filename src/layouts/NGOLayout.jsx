import { Link, Outlet } from 'react-router-dom';
import { Bell } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import { useAuth } from '../context/auth.js';

export default function NGOLayout() {
  const { user } = useAuth();

  return (
    <div className="dashboard-shell">
      <Sidebar role="ngo" />
      <div className="dashboard-main">
        <header className="dashboard-topbar"><h3>NGO Operations</h3><div className="topbar-actions"><button className="icon-button" aria-label="Notifications"><Bell size={19} /></button><Link to="/profile" className="dashboard-profile" aria-label="Open your profile"><div className="avatar ngo-avatar">{user?.name?.charAt(0).toUpperCase() || 'N'}</div><div><strong>{user?.name}</strong><small>{user?.role}</small></div></Link></div></header>
        <Outlet />
      </div>
    </div>
  );
}
