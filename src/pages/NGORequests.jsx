import { useState } from 'react';
import { ClipboardList, MapPin } from 'lucide-react';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

const statusLabel = value => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());

export default function NGORequests() {
  const { user } = useAuth();
  const { organizations, getOrganizationRequests, acceptRoutedRequest, updateResponderRequest } = useCommunity();
  const organization = organizations.find(item => item.ownerEmail === user?.email?.toLowerCase());
  const routedRequests = organization ? getOrganizationRequests(organization) : [];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const availableStatuses = [...new Set(routedRequests.map(request => request.status))].sort();
  const searchTerm = query.trim().toLowerCase();
  const filteredRequests = routedRequests.filter(request => (
    (!status || request.status === status)
    && (!searchTerm || [
      request.id,
      request.title,
      request.type,
      request.targetDistrict,
      request.targetState,
      request.sourceState,
      request.description,
    ].filter(Boolean).join(' ').toLowerCase().includes(searchTerm))
  ));

  function accept(id) {
    setError('');
    setNotice('');
    try {
      acceptRoutedRequest(id);
      setNotice('Request accepted and assigned to your organization.');
    } catch (acceptError) {
      setError(acceptError instanceof Error ? acceptError.message : 'Unable to accept this request.');
    }
  }

  function updateStatus(id, nextStatus) {
    setError('');
    setNotice('');
    try {
      updateResponderRequest(id, nextStatus);
      setNotice(`Request marked ${statusLabel(nextStatus).toLowerCase()}.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update request status.');
    }
  }

  return (
    <div className="dashboard-page ngo-dashboard">
      <div className="page-title">
        <div><h1>Routed Requests</h1><p>Review and manage relief requests assigned or routed to your organization.</p></div>
        <span className="admin-badge status-approved">Verified organization</span>
      </div>
      <div className="admin-filter-bar panel" role="search" aria-label="Filter routed requests">
        <label>Search requests<input value={query} onChange={event => setQuery(event.target.value)} placeholder="ID, type, location, or details" /></label>
        <label>Status<select value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>{availableStatuses.map(value => <option value={value} key={value}>{statusLabel(value)}</option>)}</select></label>
      </div>
      {error && <div className="auth-error" role="alert">{error}</div>}
      {notice && <div className="success-banner" role="status">{notice}</div>}
      <section className="panel ngo-request-card">
        <div className="panel-heading"><h3>Relief requests</h3><span>{filteredRequests.length} of {routedRequests.length} request(s)</span></div>
        <div className="admin-record-list" aria-live="polite">
          {filteredRequests.map(request => (
            <article className="admin-record" key={request.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title">
                  <ClipboardList size={18} />
                  <h2>{request.title || 'Relief request'}</h2>
                  <span className={`admin-badge status-${request.status}`}>{statusLabel(request.status)}</span>
                </div>
                <p><MapPin size={14} /> {[request.targetDistrict, request.targetState].filter(Boolean).join(', ') || 'Location pending'}{request.sourceState ? ` · Offered from ${request.sourceState}` : ''}</p>
                <div className="admin-badges">
                  <span className="admin-badge">{request.id}</span>
                  <span className={`admin-badge priority-${(request.priority || 'medium').toLowerCase()}`}>{request.priority || 'Medium'} priority</span>
                  <span className="admin-badge">{request.type || 'Relief'}</span>
                </div>
                <p>{request.description || 'No additional details provided.'}</p>
                {request.createdAt && <small>Submitted {new Date(request.createdAt).toLocaleString()}</small>}
              </div>
              <div className="admin-record-controls">
                {request.status === 'approved' && !request.assignedOrganizationId && <button className="btn btn-primary" type="button" onClick={() => accept(request.id)}>Accept request</button>}
                {request.assignedOrganizationId === organization?.id && request.status === 'assigned' && <button className="btn btn-primary" type="button" onClick={() => updateStatus(request.id, 'in_progress')}>Start response</button>}
                {request.assignedOrganizationId === organization?.id && request.status === 'in_progress' && <button className="btn btn-primary" type="button" onClick={() => updateStatus(request.id, 'resolved')}>Mark resolved</button>}
              </div>
            </article>
          ))}
          {!filteredRequests.length && <div className="panel admin-empty">{routedRequests.length ? 'No routed requests match these filters.' : 'No approved requests currently match your service area.'}</div>}
        </div>
      </section>
    </div>
  );
}
