import { Link } from 'react-router-dom';
import { ClipboardList, HeartHandshake, MapPin, Siren } from 'lucide-react';

export default function UserDashboard() {
  return (
    <div className="dashboard-page user-dashboard">
      <div className="page-title"><div><h1>Your Dashboard</h1><p>Stay connected to help, updates and emergency resources.</p></div></div>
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
