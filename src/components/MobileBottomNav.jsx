import { ClipboardList, House, MapPin, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function MobileBottomNav() {
  const items = [
    ['Home', '/home', House],
    ['Map', '/map', MapPin],
    ['Requests', '/track', ClipboardList],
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
