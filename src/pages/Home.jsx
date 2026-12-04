import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Package, Siren, Users } from 'lucide-react';
import { useCommunity } from '../context/community.js';
import { getDashboardPath, useAuth } from '../context/auth.js';

export default function Home() {
  const { user } = useAuth();
  const { organizations, volunteers, requests } = useCommunity();
  const registeredOrganizations = organizations;
  const dashboardPath = getDashboardPath(user);
  const services = [
    [Siren, 'Emergency Response', 'Get immediate assistance through the CONNECT INDIA team.', 'red'],
    [Building2, 'Find Nearby Help', 'Locate hospitals, NGOs and rescue organizations.', 'blue'],
    [Users, 'Volunteer Support', 'Join trained volunteers helping communities.', 'green'],
    [Package, 'Resource Sharing', 'Share food, medicines, clothing and shelter.', 'yellow'],
  ];
  return (
    <>
      <section className="hero-section">
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-kicker">Emergency support across India</span>
          <h1>Together We Can<br /><em>Save Lives</em></h1>
          <p>Connecting people in need with nearby NGOs, volunteers and emergency support.</p>
          <div className="hero-buttons">
            <Link className="btn hero-primary" to={user?.role === 'NGO' ? '/ngo' : user?.role === 'Volunteer' ? dashboardPath : '/request-help'}>{user?.role === 'NGO' ? 'Organization Dashboard' : user?.role === 'Volunteer' ? 'Assigned Tasks' : 'Request Emergency Help'} <ArrowRight size={18} /></Link>
            <Link className="btn hero-secondary" to={user?.role === 'User' ? '/volunteer' : dashboardPath}>{user?.role === 'User' ? 'Apply as Volunteer' : 'Open Dashboard'}</Link>
          </div>
        </div>
        <div className="hero-message">INDIA<br /><strong>STRONGER<br />TOGETHER</strong></div>
      </section>
      <section className="service-strip">
        {services.map(([Icon, title, text, color]) => (
          <article className="service-card" key={title}>
            <div className={`service-icon ${color}`}><Icon size={25} /></div>
            <div><h3>{title}</h3><p>{text}</p></div>
          </article>
        ))}
      </section>
      <section className="section">
        <div className="section-heading"><div><span>How it works</span><h2>From distress to coordinated relief</h2></div><Link to="/about">Learn about our mission <ArrowRight size={16} /></Link></div>
        <div className="steps-grid">
          {[
            ['01', 'Submit a request', 'Share the emergency, location and immediate needs.'],
            ['02', 'Team verification', 'CONNECT INDIA verifies and prioritizes every request.'],
            ['03', 'NGO assignment', 'Our team contacts and assigns a suitable organization.'],
            ['04', 'Relief & monitoring', 'The response is monitored until the request is resolved.'],
          ].map(([num, title, text]) => <article className="step-card" key={num}><b>{num}</b><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>
      <section className="impact-section">
        <div><span className="eyebrow">Community impact</span><h2>Coordinated help makes<br />a stronger response.</h2></div>
        <div className="impact-grid">
          <div><strong>{registeredOrganizations.length}</strong><span>Registered organizations</span></div><div><strong>{volunteers.length}</strong><span>Approved volunteers</span></div><div><strong>{requests.filter(item => item.status === 'resolved').length}</strong><span>Resolved requests</span></div>
        </div>
      </section>
    </>
  );
}
