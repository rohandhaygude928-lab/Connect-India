import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CircleUserRound, LogOut, Menu, X } from 'lucide-react';
import Brand from './Brand.jsx';
import { getDashboardPath, hasRole, useAuth } from '../context/auth.js';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isAdmin = hasRole(user, 'Admin');
  const dashboardPath = getDashboardPath(user);
  const links = isAdmin
    ? [
      ['Admin Dashboard', '/admin'],
      ['Emergency Requests', '/admin/requests'],
      ['NGO Coordination', '/ngo-coordination'],
      ['Volunteers', '/admin/volunteers'],
      ['Live Map', '/admin/map'],
    ]
    : user?.role === 'NGO'
      ? [
        ['Dashboard', dashboardPath], ['Requests', '/ngo/requests'], ['Map', '/map'],
        ['Organizations', '/ngo/profile'], ['Support a Region', '/donate'],
      ]
      : user?.role === 'Volunteer'
        ? [
          ['Dashboard', dashboardPath], ['Assigned Tasks', '/volunteer/dashboard'], ['Map', '/map'],
          ['Organizations', '/organizations'],
        ]
        : [
          ['Dashboard', dashboardPath], ['Request Help', '/request-help'], ['Live Map', '/map'],
          ['Donate / Resources', '/donate'], ['Apply as Volunteer', '/volunteer'], ['Organizations', '/organizations'],
        ];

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
    <header className="public-navbar">
      <Link to={isAdmin ? '/admin' : '/home'} className="brand-link" aria-label="CONNECT INDIA home"><Brand /></Link>
      <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
        {links.map(([label, path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}
        <button className="mobile-menu-logout" type="button" onClick={handleLogout} aria-label="Log out"><LogOut size={15} /> Logout</button>
      </nav>
      <div className="nav-actions">
        <Link to="/profile" className="profile-nav" aria-label={`Profile for ${user?.name || 'account'}, ${user?.role || 'User'} account`}>
          <span className="profile-nav-avatar"><CircleUserRound size={19} /></span>
          <span className="profile-nav-name">{user?.name || 'My Profile'}</span>
        </Link>
        <button className="btn btn-ghost nav-logout" type="button" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={15} /> Logout</button>
      </div>
      {logoutError && <p className="auth-error" role="alert">{logoutError}</p>}
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
    </header>
  );
}
