import { Link } from 'react-router-dom';
import { useCommunity } from '../context/community.js';

export default function AdminReports() {
  const { requests, organizations, volunteerApplications } = useCommunity();
  const reportCards = [
    ['Relief requests', requests.length, '/admin/requests'],
    ['Resolved requests', requests.filter(item => item.status === 'resolved').length, '/admin/requests'],
    ['Registered organizations', organizations.length, '/admin/organizations'],
    ['Approved volunteers', volunteerApplications.filter(item => item.status === 'approved').length, '/admin/volunteers'],
  ];
  return (
    <div className="dashboard-page">
      <div className="page-title"><div><h1>Reports</h1><p>Current operational totals from registrations and relief activity.</p></div></div>
      <div className="admin-report-grid">
        {reportCards.map(([title, count, path]) => <Link className="admin-report-card" to={path} key={title}><span>{title}</span><strong>{count}</strong></Link>)}
      </div>
      <div className="admin-record-list">
        {reportCards.map(([title, count, path]) => (
          <article className="admin-record" key={title}>
            <div className="admin-record-copy"><div className="admin-record-title"><h2>{title}</h2><span className="admin-badge">{count}</span></div><p>Current registrations and request status totals.</p></div>
            <div className="admin-record-controls"><Link className="btn btn-outline" to={path}>View records</Link></div>
          </article>
        ))}
        {!requests.length && !organizations.length && !volunteerApplications.length && <div className="panel admin-empty">No activity is available to report yet.</div>}
      </div>
    </div>
  );
}
