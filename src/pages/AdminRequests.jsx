import { useState } from 'react';

const initialRequests = [
  { id: 'CI-4821', category: 'Flood and Water Supply', district: 'Purnia', village: 'Ramnagar', priority: 'High', status: 'Pending', verified: false },
  { id: 'CI-4817', category: 'Medical Assistance', district: 'Madhubani', village: 'Sakri', priority: 'Medium', status: 'In Progress', verified: true },
  { id: 'CI-4809', category: 'Rescue Support', district: 'Patna', village: 'Digha', priority: 'High', status: 'Assigned', verified: true },
  { id: 'CI-4798', category: 'Shelter Required', district: 'Gaya', village: 'Bodh Gaya', priority: 'Low', status: 'Resolved', verified: true },
];

const statuses = ['Pending', 'Under Review', 'Assigned', 'In Progress', 'Resolved'];
const categories = [...new Set(initialRequests.map(request => request.category))];
const districts = [...new Set(initialRequests.map(request => request.district))];

export default function AdminRequests() {
  const [requests, setRequests] = useState(initialRequests);
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  const filteredRequests = requests.filter(request => (
    (!district || request.district === district)
    && request.village.toLowerCase().includes(village.trim().toLowerCase())
    && (!category || request.category === category)
    && (!status || request.status === status)
  ));

  function updateRequest(id, updates) {
    setRequests(current => current.map(request => (
      request.id === id ? { ...request, ...updates } : request
    )));
  }

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Emergency Requests</h1>
          <p>Verify reports, prioritize response, and track each request to resolution.</p>
        </div>
      </div>
      <div className="demo-note">Demo records: status and verification changes are local to this page.</div>
      <div className="admin-filter-bar panel" role="search" aria-label="Filter emergency requests">
        <label>
          District
          <select value={district} onChange={event => setDistrict(event.target.value)}>
            <option value="">All districts</option>
            {districts.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Village
          <input value={village} onChange={event => setVillage(event.target.value)} placeholder="Search village" />
        </label>
        <label>
          Category
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {statuses.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
      </div>
      <div className="admin-record-list" aria-live="polite">
        {filteredRequests.map(request => (
          <article className="admin-record" key={request.id}>
            <div className="admin-record-copy">
              <div className="admin-record-title">
                <span className={`admin-badge priority-${request.priority.toLowerCase()}`}>{request.priority} priority</span>
                <h2>{request.category}</h2>
                <span className="admin-badge">{request.id}</span>
              </div>
              <p>{request.village}, {request.district} district</p>
              <div className="admin-badges">
                <span className={`admin-badge status-${request.status.toLowerCase().replace(/\s+/g, '-')}`}>{request.status}</span>
                <span className={`admin-badge ${request.verified ? 'status-verified' : 'status-unverified'}`}>
                  {request.verified ? 'Verified' : 'Needs verification'}
                </span>
              </div>
            </div>
            <div className="admin-record-controls">
              <label className="admin-field">
                Update status
                <select
                  aria-label={`Update status for ${request.id}`}
                  value={request.status}
                  onChange={event => updateRequest(request.id, { status: event.target.value })}
                >
                  {statuses.map(name => <option key={name}>{name}</option>)}
                </select>
              </label>
              <button
                className={`btn ${request.verified ? 'btn-ghost' : 'btn-primary'}`}
                type="button"
                onClick={() => updateRequest(request.id, { verified: !request.verified })}
              >
                {request.verified ? 'Mark unverified' : 'Verify request'}
              </button>
            </div>
          </article>
        ))}
        {filteredRequests.length === 0 && (
          <div className="panel admin-empty">No emergency requests match these filters.</div>
        )}
      </div>
    </div>
  );
}
