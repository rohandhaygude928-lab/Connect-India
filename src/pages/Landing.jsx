import { Link } from 'react-router-dom';
import heroImg from '../assets/hero-emergency.jpg';
import Brand from '../components/Brand.jsx';
import { ArrowRight, Building2, Package, Siren, Users } from 'lucide-react';

export default function Landing() {
  const services = [
    [Siren, 'Emergency Response', 'Get immediate assistance during disasters', 'red'],
    [Building2, 'Find Nearby Help', 'Locate government, NGOs, hospitals and rescue teams', 'blue'],
    [Users, 'Volunteer Support', 'Join and contribute in relief operations', 'green'],
    [Package, 'Resource Sharing', 'Food, medicines, shelter and more', 'yellow'],
  ];
  return (
    <main className="reference-landing">
      <div className="desktop-landing">
        <nav className="reference-navbar">
          <Link to="/" className="brand-link"><Brand /></Link>
          <div className="reference-navlinks">
            <Link to="/">Home</Link><Link to="/about">About</Link><Link to="/request-help">Services</Link>
            <Link to="/organizations">Organizations</Link><Link to="/volunteer">Volunteer</Link>
            <Link to="/donate">Resources</Link><Link to="/contact">Contact</Link>
          </div>
          <div className="reference-navactions"><Link to="/login" className="btn btn-outline">Login</Link><Link to="/register" className="btn btn-primary">Sign Up</Link></div>
        </nav>
        <section className="reference-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(5,24,53,.96) 0%, rgba(5,24,53,.72) 48%, rgba(5,24,53,.18)), url(${heroImg})` }}>
          <div className="reference-hero-copy">
            <h1>Connect <em>India</em></h1>
            <p className="reference-subtitle">People | Organizations | Resources | Faster Relief</p>
            <p className="reference-description">A unified platform to connect government bodies, NGOs, hospitals and volunteers during natural disasters. Together for a safer and stronger India.</p>
            <div className="reference-hero-actions"><Link to="/request-help" className="btn btn-primary">Request Help <ArrowRight size={17} /></Link><Link to="/volunteer" className="btn reference-secondary">Join as Volunteer</Link></div>
          </div>
          <div className="india-strong"><strong>INDIA</strong><span>STRONGER<br />TOGETHER</span></div>
        </section>
        <section className="reference-actions">
          {services.map(([Icon, title, text, color]) => <article className="reference-action-card" key={title}><div className={`reference-action-icon ${color}`}><Icon size={24} /></div><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </section>
      </div>
      <div className="mobile-welcome">
        <img src={heroImg} alt="" />
        <div className="mobile-welcome-overlay" />
        <div className="mobile-welcome-brand"><Brand /><span>UNITED FOR A SAFER TOMORROW.</span></div>
        <div className="mobile-welcome-actions"><Link to="/register" className="btn btn-primary">Get Started</Link><Link to="/login" className="btn">Login</Link></div>
      </div>
    </main>
  );
}
