import { Link } from 'react-router-dom';
import { Bell, Building2, ClipboardList, HeartHandshake, MapPin, Siren, Users } from 'lucide-react';

export default function UserDashboard() {
  const actions = [
    [Siren, 'Request Help', 'red', '/request-help'],
    [Building2, 'Nearby Organizations', 'blue', '/organizations'],
    [Users, 'Volunteer', 'green', '/volunteer'],
    [HeartHandshake, 'Donate / Resources', 'gold', '/donate'],
  ];
  return (
    <div className="dashboard-page user-dashboard">
      <div className="page-title mobile-dashboard-title"><div><h1>Hello,</h1><p>Stay Safe, Stay Connected!</p></div><button className="icon-button" aria-label="Notifications"><Bell size={18} /><span className="notification-dot" /></button></div>
      <div className="mobile-dashboard-search"><MapPin size={16} /><input aria-label="Search help" placeholder="Search help, organizations..." /></div>
      <div className="user-actions-grid mobile-action-grid">
        {actions.map(([Icon, title, color, path]) => <Link to={path} className={`mobile-action-card ${color}`} key={title}><span><Icon size={23} /></span><strong>{title}</strong></Link>)}
      </div>
      <section className="panel mobile-alert-card"><div className="panel-heading"><h3>Recent Alerts</h3><Link to="/track">View All</Link></div><article className="request-row"><div className="request-icon red"><Siren size={18} /></div><div><strong>Flood Alert</strong><span>Purnia, Bihar · 2 min ago</span></div></article></section>
      <section className="user-welcome panel">
        <div><span className="eyebrow">CONNECT INDIA COMMUNITY</span><h2>Welcome to your response hub</h2><p>Submit a request and our coordination team will help connect you with appropriate support.</p></div>
        <Link className="btn btn-primary" to="/request-help"><Siren size={17} /> Request Emergency Help</Link>
      </section>
      <div className="user-actions-grid">
        <Link to="/track" className="user-action-card"><ClipboardList /><strong>Track a Request</strong><span>Follow progress updates from the coordination team.</span></Link>
        <Link to="/map" className="user-action-card"><MapPin /><strong>Live Response Map</strong><span>View response locations and nearby resources.</span></Link>
        <Link to="/volunteer" className="user-action-card"><HeartHandshake /><strong>Volunteer</strong><span>Share your skills and support local communities.</span></Link>
      </div>
    </div>
  );
}
