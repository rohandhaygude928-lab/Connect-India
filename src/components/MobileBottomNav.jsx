import { ClipboardList, House, MapPin, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { getDashboardPath, hasRole, useAuth } from '../context/auth.js';

export default function MobileBottomNav() {
  const { user } = useAuth();
  const isAdmin = hasRole(user, 'Admin');
  const items = [
    ['Home', isAdmin ? '/admin' : getDashboardPath(user), House],
    ['Map', isAdmin ? '/admin/map' : '/map', MapPin],
    ['Requests', isAdmin ? '/admin/requests' : hasRole(user, 'NGO') ? '/ngo/requests' : hasRole(user, 'Volunteer') ? '/volunteer/dashboard' : '/track', ClipboardList],
    ['Profile', '/profile', UserRound],
  ];
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map(([label, path, Icon]) => (
        <NavLink key={path} to={path}><Icon size={20} /><span>{label}</span></NavLink>
      ))}
    </nav>
  );
}
