import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Building2, Users, Map, Bell, FileText, Settings, LogOut, PackageCheck, UserRound } from 'lucide-react';
import Brand from './Brand.jsx';
import { useAuth } from '../context/auth.js';

const adminLinks = [
  ['Dashboard', '/admin', LayoutDashboard],
  ['Requests', '/admin/requests', ClipboardList],
  ['Map & Tracking', '/admin/map', Map],
  ['Organizations', '/admin/organizations', Building2],
  ['Volunteers', '/admin/volunteers', Users],
  ['Users', '/admin/users', UserRound],
  ['Resources', '/ngo-coordination', PackageCheck],
  ['Notifications', '/admin/notifications', Bell],
  ['Reports', '/admin/reports', FileText],
  ['Settings', '/admin/settings', Settings],
];

const ngoLinks = [
  ['Dashboard', '/ngo', LayoutDashboard],
  ['Requests', '/ngo/requests', ClipboardList],
  ['Organizations', '/ngo/profile', Building2],
  ['Reports', '/ngo/reports', PackageCheck],
];

export default function Sidebar({ role = 'admin' }) {
  const [logoutError, setLogoutError] = useState('');
  const links = role === 'ngo' ? ngoLinks : adminLinks;
  const navigate = useNavigate();
  const { logout } = useAuth();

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
    <aside className="sidebar">
      <Brand compact inverse />
      <nav aria-label={role === 'ngo' ? 'NGO operations' : 'Admin operations'}>
        {links.map(([label, path, Icon]) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/admin' || path === '/ngo'}
            aria-label={label}
            title={label}
          >
            <Icon size={18} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <button className="sidebar-logout" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={18} /><span>Logout</span></button>
      {logoutError && <p className="sidebar-error" role="alert">{logoutError}</p>}
    </aside>
  );
}
