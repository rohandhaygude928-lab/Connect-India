import { Bell, Building2, CheckCircle2, ClipboardList, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCommunity } from '../context/community.js';

export default function AdminDashboard() {
  const { organizations, volunteerApplications, requests, users } = useCommunity();
  const pendingRequests = requests.filter(request => request.status === 'pending').length;
  const resolvedRequests = requests.filter(request => request.status === 'resolved').length;
  const approvedVolunteers = volunteerApplications.filter(application => application.status === 'approved').length;
  const stats = [
    [ClipboardList, requests.length, 'Total Requests', `${pendingRequests} awaiting review`, 'blue'],
    [Bell, pendingRequests, 'Pending Requests', 'Require admin review', 'amber'],
    [Building2, organizations.length, 'Active Organizations', 'Direct community registration', 'green'],
    [Users, approvedVolunteers, 'Approved Volunteers', `${volunteerApplications.filter(item => item.status === 'pending').length} applications pending`, 'purple'],
    [CheckCircle2, resolvedRequests, 'Resolved Requests', 'Verified completions', 'green'],
  ];
  const recentRequests = [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const registrations = [
    ...users.map(item => ({ ...item, kind: item.role || 'account' })),
    ...organizations.map(item => ({ ...item, kind: 'organization' })),
    ...volunteerApplications.map(item => ({ ...item, kind: 'volunteer application' })),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6);

  return (
    <div className="dashboard-page">
      <div className="page-title"><div><h1>Dashboard</h1><p>Live overview of CONNECT INDIA registrations and relief activity.</p></div></div>
      <div className="stats-grid admin-stats-grid">
        {stats.map(([Icon, value, label, detail, color]) => (
          <article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={21} /></div><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div></article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel map-panel">
          <div className="panel-heading"><h3>Cross-state response routing</h3><Link to="/admin/map">Open map</Link></div>
          <p>Approved requests are routed to registered organizations serving the affected state. The map contains only locations submitted with real registrations and requests.</p>
          <div className="activity-list">
            {requests.filter(request => request.status === 'approved' || request.status === 'assigned' || request.status === 'in_progress').slice(0, 4)
              .map(request => <p key={request.id}><ClipboardList size={16} />{request.id} · {request.title} · {[request.targetDistrict, request.targetState].filter(Boolean).join(', ') || 'Location pending'}</p>)}
            {requests.every(request => !['approved', 'assigned', 'in_progress'].includes(request.status)) && <p>No approved requests are currently routed.</p>}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading"><h3>Recent Requests</h3><Link to="/admin/requests">View All</Link></div>
          <div className="request-list">
            {recentRequests.map(request => (
              <article className="request-row" key={request.id}>
                <div className={`request-icon ${request.priority === 'High' ? 'red' : 'blue'}`}><ClipboardList size={18} /></div>
                <div><strong>{request.title}</strong><span>{[request.targetDistrict, request.targetState].filter(Boolean).join(', ') || 'Location pending'}</span></div>
                <b className={`severity ${request.priority === 'High' ? 'red' : 'blue'}`}>{request.status}</b>
              </article>
            ))}
            {!recentRequests.length && <p className="admin-empty">No relief requests have been submitted.</p>}
          </div>
        </section>
      </div>
      <div className="dashboard-grid bottom-grid">
        <section className="panel"><div className="panel-heading"><h3>Approval Queue</h3></div><div className="activity-list">
          <p><ClipboardList size={16} />{pendingRequests} relief request(s) awaiting review <Link to="/admin/requests">Review</Link></p>
          <p><Users size={16} />{volunteerApplications.filter(item => item.status === 'pending').length} volunteer application(s) awaiting review <Link to="/admin/volunteers">Review</Link></p>
        </div></section>
        <section className="panel"><div className="panel-heading"><h3>Recent Registrations</h3><Link to="/admin/users">All accounts</Link></div><div className="activity-list">
          {registrations.map((item, index) => <p key={`${item.kind}-${item.email}-${item.id || index}`}><Users size={16} />{item.name} · {item.kind}</p>)}
          {!registrations.length && <p>No account or organization registrations yet.</p>}
        </div></section>
      </div>
    </div>
  );
}
