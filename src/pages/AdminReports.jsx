import { Link } from 'react-router-dom';

const reports = [
  { id: 'report-1', title: 'Emergency request summary', period: 'October 2026', status: 'Ready', to: '/admin/requests', action: 'View requests' },
  { id: 'report-2', title: 'NGO coordination activity', period: 'October 2026', status: 'Ready', to: '/ngo-coordination', action: 'View coordination' },
  { id: 'report-3', title: 'Volunteer deployment overview', period: 'October 2026', status: 'Ready', to: '/admin/volunteers', action: 'View volunteers' },
];

export default function AdminReports() {
  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Reports</h1>
          <p>Operational summaries for requests, coordination, and volunteer deployment.</p>
        </div>
      </div>
      <div className="demo-note">Report figures are illustrative demo data.</div>
      <div className="admin-report-grid">
        <article className="admin-report-card"><span>Requests reviewed</span><strong>254</strong></article>
        <article className="admin-report-card"><span>Requests resolved</span><strong>196</strong></article>
        <article className="admin-report-card"><span>Active response partners</span><strong>48</strong></article>
      </div>
      <div className="admin-record-list">
        {reports.map(report => (
          <article className="admin-record" key={report.id}>
            <div className="admin-record-copy">
              <div className="admin-record-title"><h2>{report.title}</h2><span className="admin-badge status-verified">{report.status}</span></div>
              <p>Reporting period: {report.period}</p>
            </div>
            <div className="admin-record-controls">
              <Link className="btn btn-outline" to={report.to}>{report.action}</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
