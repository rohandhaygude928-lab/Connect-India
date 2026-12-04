import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Building2, ClipboardList, HeartHandshake, MapPin, Siren, Users } from 'lucide-react';
import DigitalIdCard from '../components/DigitalIdCard.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

export default function UserDashboard() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { requests, volunteerApplications } = useCommunity();
  const ownRequests = requests.filter(request => request.ownerEmail === user?.email?.toLowerCase());
  const volunteerApplication = volunteerApplications.find(item => item.email === user?.email?.toLowerCase());
  const [search, setSearch] = useState('');
  const actions = [
    [Siren, 'Request Help', 'red', '/request-help'],
    [Building2, 'Nearby Organizations', 'blue', '/organizations'],
    [Users, 'Volunteer', 'green', '/volunteer'],
    [HeartHandshake, 'Donate / Resources', 'gold', '/donate'],
  ];

  function searchOrganizations(event) {
    event.preventDefault();
    navigate(`/organizations?q=${encodeURIComponent(search.trim())}`);
  }

  return (
    <div className="dashboard-page user-dashboard">
      <div className="page-title mobile-dashboard-title"><div><h1>Hello, {user?.name?.split(' ')[0] || 'there'}!</h1><p>Stay Safe, Stay Connected!</p></div><Link to="/track" className="icon-button" aria-label="View request notifications"><Bell size={18} /></Link></div>
      <form className="mobile-dashboard-search" role="search" onSubmit={searchOrganizations}><MapPin size={16} /><input aria-label="Search organizations" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search organizations or region" /><button className="sr-only" type="submit">Search</button></form>
      <div className="user-actions-grid mobile-action-grid">
        {actions.map(([Icon, title, color, path]) => <Link to={path} className={`mobile-action-card ${color}`} key={title}><span><Icon size={23} /></span><strong>{title}</strong></Link>)}
      </div>
      <section className="panel mobile-alert-card">
        <div className="panel-heading"><h3>Your Recent Requests</h3><Link to="/track">View All</Link></div>
        {ownRequests.slice(0, 3).map(request => (
          <article className="request-row" key={request.id}>
            <div className={`request-icon ${request.priority === 'High' ? 'red' : 'blue'}`}><Siren size={18} /></div>
            <div><strong>{request.title}</strong><span>{[request.targetDistrict, request.targetState].filter(Boolean).join(', ') || 'Location pending'} · {request.status}</span></div>
          </article>
        ))}
        {!ownRequests.length && <p className="admin-empty">Your submitted requests will appear here.</p>}
      </section>
      {volunteerApplication && <section className="panel volunteer-application-summary">
        <div><span className="eyebrow">Volunteer application</span><h2>{volunteerApplication.status === 'approved' ? 'Your volunteer access is approved' : `Application ${volunteerApplication.status}`}</h2><p>{volunteerApplication.status === 'approved' ? 'Open your verified volunteer dashboard and digital ID card.' : 'Volunteer access and tasks unlock after admin approval.'}</p></div>
        {volunteerApplication.status === 'approved' ? <Link className="btn btn-primary" to="/volunteer/dashboard">Open Volunteer Dashboard</Link> : <span className={`admin-badge status-${volunteerApplication.status}`}>{volunteerApplication.status}</span>}
      </section>}
      <section className="user-welcome panel">
        <div><span className="eyebrow">CONNECT INDIA COMMUNITY</span><h2>Welcome to your response hub</h2><p>Submit a request for help or offer resources. Requests are reviewed before response details are dispatched.</p></div>
        <Link className="btn btn-primary" to="/request-help"><Siren size={17} /> Request Emergency Help</Link>
      </section>
      <div className="user-actions-grid">
        <Link to="/track" className="user-action-card"><ClipboardList /><strong>Track a Request</strong><span>Follow progress updates from the coordination team.</span></Link>
        <Link to="/map" className="user-action-card"><MapPin /><strong>Live Response Map</strong><span>View registered response locations.</span></Link>
        <Link to="/volunteer" className="user-action-card"><HeartHandshake /><strong>Apply as Volunteer</strong><span>Apply after signing in; admin approval is required.</span></Link>
      </div>
      <DigitalIdCard
        name={user?.name}
        role="User"
        email={user?.email}
        phone={user?.phone}
        identifier={user?.memberId || user?.email}
        identifierLabel={user?.memberId ? 'Member ID' : 'Account Email'}
        region={[user?.city, user?.district, user?.state].filter(Boolean).join(', ')}
        photo={user?.idPhoto}
        onPhotoChange={photo => updateProfile({ idPhoto: photo })}
      />
    </div>
  );
}
