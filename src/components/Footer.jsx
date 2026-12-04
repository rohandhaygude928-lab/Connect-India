import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Brand from './Brand.jsx';
import { useAuth } from '../context/auth.js';

export default function Footer() {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'Admin' ? '/admin' : user?.role === 'NGO' ? '/ngo' : user?.role === 'User' ? '/user' : '/home';

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div><Brand inverse /><p>One platform for emergency coordination, verified organizations and faster community relief across India.</p></div>
        <div><h4>Quick Links</h4><Link to="/about">About Us</Link><Link to="/request-help">Request Help</Link><Link to="/organizations">Organizations</Link><Link to="/map">Live Map</Link></div>
        <div><h4>Get Involved</h4><Link to="/volunteer">Become a Volunteer</Link><Link to="/donate">Donate Resources</Link>{user ? <Link to={dashboardPath}>Your Dashboard</Link> : <Link to="/register">Create an Account</Link>}</div>
        <div><h4>Contact</h4><p><ShieldCheck size={15} /> Ambresh (Admin)</p><p><Phone size={15} /> <a href="tel:+917483784428">+91 7483784428</a></p><p><Mail size={15} /> <a href="mailto:dkambresh@gmail.com">dkambresh@gmail.com</a></p><p><MapPin size={15} /> bidar karnataka, India</p></div>
      </div>
      <div className="footer-bottom"><span>© 2026 CONNECT INDIA. All rights reserved.</span><span>Privacy · Terms · Safety</span></div>
    </footer>
  );
}
