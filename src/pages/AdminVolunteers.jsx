import { useState } from 'react';
import { MapPin, ShieldCheck, Trash2, Users } from 'lucide-react';
import { StateSelect } from '../components/StateFields.jsx';
import { useCommunity } from '../context/community.js';

export default function AdminVolunteers() {
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const { volunteerApplications, reviewVolunteerApplication, deleteVolunteerApplication } = useCommunity();
  const filteredApplications = volunteerApplications.filter(application => (
    [application.name, application.skills, application.availability, application.city, application.district, application.state, application.email]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
    && (!stateFilter || application.state === stateFilter || application.serviceStates?.includes(stateFilter))
  ));

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div><h1>Volunteer Applications</h1><p>Approve applicants before granting verified volunteer access and task details.</p></div>
      </div>
      <div className="admin-filter-bar panel" role="search" aria-label="Search volunteer applications">
        <label>Search applications<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, skill, location, or email" /></label>
        <label>Filter by state<StateSelect value={stateFilter} onChange={event => setStateFilter(event.target.value)} /></label>
      </div>
      <div className="admin-record-list">
        {filteredApplications.map(application => {
          const location = [application.city, application.district, application.state].filter(Boolean).join(', ');
          return (
            <article className="admin-record" key={application.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title">
                  <Users size={18} aria-hidden="true" />
                  <h2>{application.name}</h2>
                  <span className={`admin-badge status-${application.status}`}>{application.status}</span>
                </div>
                {location && <p><MapPin size={14} aria-hidden="true" /> {location}</p>}
                <small>{application.email}{application.phone ? ` · ${application.phone}` : ''}</small>
                {application.availability && <small>Availability: {application.availability}</small>}
                {application.skills && <small>Skills: {application.skills}</small>}
                {application.experience && <small>Experience: {application.experience}</small>}
                {application.volunteerId && <small>Digital ID: {application.volunteerId}</small>}
                <small>Submitted {new Date(application.createdAt).toLocaleString()}</small>
                <small>Password: not collected or stored.</small>
              </div>
              <div className="admin-record-controls">
                {application.status !== 'approved' && <button className="btn btn-primary" type="button" onClick={() => reviewVolunteerApplication(application.id, 'approved')}><ShieldCheck size={15} /> Approve</button>}
                {application.status === 'pending' && <button className="btn btn-outline" type="button" onClick={() => reviewVolunteerApplication(application.id, 'rejected')}>Reject</button>}
                <button className="btn btn-outline" type="button" onClick={() => {
                  if (window.confirm(`Delete volunteer application for ${application.name}?`)) deleteVolunteerApplication(application.id);
                }}><Trash2 size={15} /> Delete</button>
              </div>
            </article>
          );
        })}
        {filteredApplications.length === 0 && <div className="panel admin-empty">{volunteerApplications.length ? 'No volunteer applications match your search.' : 'No volunteer applications have been submitted yet.'}</div>}
      </div>
    </div>
  );
}
