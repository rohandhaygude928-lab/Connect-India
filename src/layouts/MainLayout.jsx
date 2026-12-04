import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import { hasRole, useAuth } from '../context/auth.js';

export default function MainLayout() {
  const { user } = useAuth();
  const isAdmin = hasRole(user, 'Admin');
  return <div className="main-layout"><Navbar /><main><Outlet /></main>{!isAdmin && <Footer />}<MobileBottomNav /></div>;
}
