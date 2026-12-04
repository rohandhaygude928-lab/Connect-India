import { useState } from 'react';
import { Building2, MapPin, Trash2 } from 'lucide-react';
import { StateSelect } from '../components/StateFields.jsx';
import { useCommunity } from '../context/community.js';

export default function AdminOrganizations() {
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const { organizations, deleteOrganization } = useCommunity();

  const filteredOrganizations = organizations.filter(organization => (
    [organization.name, organization.district, organization.city, organization.services, organization.state, organization.email]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
    && (!stateFilter || organization.state === stateFilter || organization.serviceStates?.includes(stateFilter))
  ));

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Organizations</h1>
          <p>Registered organizations can coordinate relief immediately. Manage their profiles and remove records when needed.</p>
        </div>
      </div>
      <div className="admin-filter-bar panel" role="search" aria-label="Search organizations">
        <label>
          Search organizations
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, district, city, or service" />
        </label>
        <label>Filter by state<StateSelect value={stateFilter} onChange={event => setStateFilter(event.target.value)} /></label>
      </div>
      <div className="admin-record-list">
        {filteredOrganizations.map(organization => {
          const location = [organization.city, organization.district, organization.state].filter(Boolean).join(', ');
          return (
            <article className="admin-record" key={organization.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title">
                  <Building2 size={19} aria-hidden="true" />
                  <h2>{organization.name}</h2>
                  <span className="admin-badge status-approved">Active</span>
                </div>
                {location && <p><MapPin size={14} aria-hidden="true" /> {location}</p>}
                {organization.contactName && <small>Contact: {organization.contactName}</small>}
                <small>Email: {organization.email}{organization.phone ? ` · Phone: ${organization.phone}` : ''}</small>
                {(organization.focusAreas || []).length > 0 && <small>Focus areas: {organization.focusAreas.join(', ')}</small>}
                {(organization.serviceStates || []).length > 0 && <small>States served: {organization.serviceStates.join(', ')}</small>}
                {organization.services && <small>Services: {organization.services}</small>}
                <small>Relief readiness: {organization.reliefReadiness || 'Not provided'}</small>
              </div>
              <div className="admin-record-controls">
                <button className="btn btn-outline" type="button" onClick={() => {
                  if (window.confirm(`Delete organization registration for ${organization.name}?`)) deleteOrganization(organization.id);
                }}><Trash2 size={15} /> Delete</button>
              </div>
            </article>
          );
        })}
        {filteredOrganizations.length === 0 && (
          <div className="panel admin-empty">
            {organizations.length === 0 ? 'No organizations have registered yet.' : 'No organizations match your search.'}
          </div>
        )}
      </div>
    </div>
  );
}
