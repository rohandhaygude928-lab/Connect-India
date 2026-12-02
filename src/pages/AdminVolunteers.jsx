import { useState } from 'react';
import { Users } from 'lucide-react';

const volunteers = [
  { id: 'vol-1', name: 'Aarav Kulkarni', skills: 'First aid, logistics', availability: 'On call', village: 'Shivajinagar', district: 'Pune', state: 'Maharashtra' },
  { id: 'vol-2', name: 'Meera Singh', skills: 'Medical support, communications', availability: 'Weekends', village: 'Ramnagar', district: 'Purnia', state: 'Bihar' },
  { id: 'vol-3', name: 'Kabir Das', skills: 'Rescue, transport', availability: 'Full time', village: 'Digha', district: 'Patna', state: 'Bihar' },
  { id: 'vol-4', name: 'Ananya Roy', skills: 'Food distribution, shelter', availability: 'On call', village: 'Sakri', district: 'Madhubani', state: 'Bihar' },
];

const openRequests = ['CI-4821', 'CI-4817', 'CI-4809'];

export default function AdminVolunteers() {
  const [query, setQuery] = useState('');
  const [assignments, setAssignments] = useState({});

  const filteredVolunteers = volunteers.filter(volunteer => (
    [volunteer.name, volunteer.skills, volunteer.availability, volunteer.village, volunteer.district, volunteer.state]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  ));

  function assignVolunteer(id, requestId) {
    setAssignments(current => ({ ...current, [id]: requestId }));
  }

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Volunteers</h1>
          <p>Review volunteer skills and availability, then assign people to active requests.</p>
        </div>
      </div>
      <div className="demo-note">Demo volunteer records: assignments are local to this page.</div>
      <div className="admin-filter-bar panel" role="search" aria-label="Search volunteers">
        <label>
          Search volunteers
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, skill, village, district, or state" />
        </label>
      </div>
      <div className="admin-record-list">
        {filteredVolunteers.map(volunteer => {
          const assignedRequest = assignments[volunteer.id] || '';
          return (
            <article className="admin-record" key={volunteer.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title">
                  <Users size={18} aria-hidden="true" />
                  <h2>{volunteer.name}</h2>
                  <span className={`admin-badge ${assignedRequest ? 'status-pending' : 'status-verified'}`}>
                    {assignedRequest ? `Assigned to ${assignedRequest}` : 'Available'}
                  </span>
                </div>
                <p>{volunteer.village}, {volunteer.district}, {volunteer.state}</p>
                <div className="admin-badges">
                  <span className="admin-badge">{volunteer.availability}</span>
                  <span className="admin-badge">{volunteer.skills}</span>
                </div>
              </div>
              <div className="admin-record-controls">
                <label className="admin-field">
                  Assign to request
                  <select value={assignedRequest} onChange={event => assignVolunteer(volunteer.id, event.target.value)}>
                    <option value="">Available</option>
                    {openRequests.map(requestId => <option key={requestId} value={requestId}>{requestId}</option>)}
                  </select>
                </label>
              </div>
            </article>
          );
        })}
        {filteredVolunteers.length === 0 && (
          <div className="panel admin-empty">No volunteers match your search.</div>
        )}
      </div>
    </div>
  );
}
