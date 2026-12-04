import { useState } from 'react';
import { Trash2, UserRound } from 'lucide-react';
import { StateSelect } from '../components/StateFields.jsx';
import { useCommunity } from '../context/community.js';

export default function AdminUsers() {
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const { users, deleteUser } = useCommunity();
  const filteredUsers = users.filter(account => (
    [account.name, account.email, account.phone, account.city, account.district, account.state, account.role]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
    && (!stateFilter || account.state === stateFilter)
  ));

  return (
    <div className="dashboard-page">
      <div className="page-title"><div><h1>Registered Accounts</h1><p>Review saved registration details and manage user profiles. Passwords are never stored in readable form.</p></div></div>
      <div className="admin-filter-bar panel" role="search" aria-label="Search registered accounts">
        <label>Search accounts<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, email, role, or location" /></label>
        <label>Filter by state<StateSelect value={stateFilter} onChange={event => setStateFilter(event.target.value)} /></label>
      </div>
      <div className="admin-record-list">
        {filteredUsers.map(account => (
          <article className="admin-record" key={account.email}>
            <div className="admin-record-copy">
              <div className="admin-record-title"><UserRound size={18} /><h2>{account.name}</h2><span className="admin-badge">{account.role}</span></div>
              <p>{account.email}{account.phone ? ` · ${account.phone}` : ''}</p>
              {[account.city, account.district, account.state].filter(Boolean).length > 0
                && <small>{[account.city, account.district, account.state].filter(Boolean).join(', ')}</small>}
              {account.role === 'NGO' && <small>Organization account: active</small>}
              {account.volunteerStatus && <small>Volunteer application: {account.volunteerStatus}{account.volunteerId ? ` · ID ${account.volunteerId}` : ''}</small>}
              <small>Password: not collected or stored.</small>
            </div>
            <div className="admin-record-controls"><button className="btn btn-outline" type="button" onClick={() => {
              if (window.confirm(`Delete the profile and related records for ${account.email}?`)) deleteUser(account.email);
            }}><Trash2 size={15} /> Delete profile</button></div>
          </article>
        ))}
        {filteredUsers.length === 0 && <div className="panel admin-empty">{users.length ? 'No accounts match your search.' : 'No user or organization accounts have registered yet.'}</div>}
      </div>
    </div>
  );
}
