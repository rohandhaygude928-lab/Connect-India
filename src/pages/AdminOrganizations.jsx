import { useState } from 'react';
import { Building2, MapPin, ShieldCheck } from 'lucide-react';

const initialOrganizations = [
  { id: 'org-1', name: 'Sahyadri Hospital', district: 'Pune', village: 'Shivajinagar', services: 'Medical, Rescue', verified: true, documents: ['Registration certificate', 'Medical license'] },
  { id: 'org-2', name: 'Red Cross Society', district: 'Patna', village: 'Gandhi Maidan', services: 'Medical, Shelter', verified: true, documents: ['Society registration', 'Relief operations permit'] },
  { id: 'org-3', name: 'Bihar Relief Team', district: 'Purnia', village: 'Ramnagar', services: 'Flood, Food', verified: false, documents: ['Organization registration', 'Field team roster'] },
];

export default function AdminOrganizations() {
  const [organizations, setOrganizations] = useState(initialOrganizations);
  const [query, setQuery] = useState('');

  const filteredOrganizations = organizations.filter(organization => (
    [organization.name, organization.district, organization.village, organization.services]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  ));

  function toggleVerification(id) {
    setOrganizations(current => current.map(organization => (
      organization.id === id
        ? { ...organization, verified: !organization.verified }
        : organization
    )));
  }

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Organizations</h1>
          <p>Review partner details and registration documents before verifying an organization.</p>
        </div>
      </div>
      <div className="demo-note">Demo organization records and documents are illustrative; verification changes are local to this page.</div>
      <div className="admin-filter-bar panel" role="search" aria-label="Search organizations">
        <label>
          Search organizations
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, district, village, or service" />
        </label>
      </div>
      <div className="admin-record-list">
        {filteredOrganizations.map(organization => (
          <article className="admin-record" key={organization.id}>
            <div className="admin-record-copy">
              <div className="admin-record-title">
                <Building2 size={19} aria-hidden="true" />
                <h2>{organization.name}</h2>
                <span className={`admin-badge ${organization.verified ? 'status-verified' : 'status-unverified'}`}>
                  {organization.verified ? 'Verified' : 'Pending verification'}
                </span>
              </div>
              <p><MapPin size={14} aria-hidden="true" /> {organization.village}, {organization.district}</p>
              <small>Services: {organization.services}</small>
              <details>
                <summary>Registration documents ({organization.documents.length})</summary>
                <ul className="admin-document-list">
                  {organization.documents.map(document => <li key={document}>{document}</li>)}
                </ul>
              </details>
            </div>
            <div className="admin-record-controls">
              <button className={`btn ${organization.verified ? 'btn-ghost' : 'btn-primary'}`} type="button" onClick={() => toggleVerification(organization.id)}>
                <ShieldCheck size={15} /> {organization.verified ? 'Revoke verification' : 'Verify organization'}
              </button>
            </div>
          </article>
        ))}
        {filteredOrganizations.length === 0 && (
          <div className="panel admin-empty">No organizations match your search.</div>
        )}
      </div>
    </div>
  );
}
