import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, MapPin, Trash2 } from 'lucide-react';
import { StateSelect } from '../components/StateFields.jsx';
import { useCommunity } from '../context/community.js';

const statusLabel = value => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
const statusesFor = status => status === 'pending' ? ['pending', 'approved', 'rejected']
  : status === 'approved' ? ['approved', 'rejected']
    : status === 'assigned' ? ['assigned', 'in_progress', 'rejected']
      : status === 'in_progress' ? ['in_progress', 'resolved']
        : [status];

export default function AdminRequests() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [status, setStatus] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [error, setError] = useState('');
  const {
    requests,
    volunteerApplications,
    updateRequest,
    reviewRequest,
    deleteRequest,
    getRoutedOrganizations,
  } = useCommunity();
  const approvedVolunteers = volunteerApplications.filter(item => item.status === 'approved');
  const availableStatuses = [...new Set(requests.map(request => request.status))];
  const filteredRequests = useMemo(() => requests.filter(request => (
    (!status || request.status === status)
    && (!stateFilter || request.targetState === stateFilter)
    && [request.id, request.title, request.category, request.targetState, request.targetDistrict, request.ownerEmail]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  )), [requests, status, stateFilter, query]);

  function assignOrganization(request, organizationId) {
    setError('');
    try {
      updateRequest(request.id, {
        assignedOrganizationId: organizationId,
        assignedVolunteerId: '',
        assignedVolunteerEmail: '',
        status: organizationId ? 'assigned' : 'approved',
      });
    } catch (assignmentError) {
      setError(assignmentError instanceof Error ? assignmentError.message : 'Unable to assign this organization.');
    }
  }

  function assignVolunteer(request, volunteerId) {
    const volunteer = approvedVolunteers.find(item => item.id === volunteerId);
    setError('');
    try {
      updateRequest(request.id, {
        assignedVolunteerId: volunteerId,
        assignedVolunteerEmail: volunteer?.email || '',
        status: volunteerId || request.assignedOrganizationId ? 'assigned' : 'approved',
      });
    } catch (assignmentError) {
      setError(assignmentError instanceof Error ? assignmentError.message : 'Unable to assign this volunteer.');
    }
  }

  function changeStatus(request, nextStatus) {
    if (nextStatus === request.status) return;
    setError('');
    try {
      if (request.status === 'pending') reviewRequest(request.id, nextStatus);
      else updateRequest(request.id, { status: nextStatus });
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : 'Unable to update request status.');
    }
  }

  function changeQuery(value) {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set('q', value);
    else nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  }

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div><h1>Relief Requests</h1><p>Review incoming requests before dispatching them to approved responders.</p></div>
      </div>
      <div className="admin-filter-bar panel" role="search" aria-label="Filter relief requests">
        <label>Search requests<input value={query} onChange={event => changeQuery(event.target.value)} placeholder="ID, type, location, or requester" /></label>
        <label>Status<select value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>{availableStatuses.map(value => <option value={value} key={value}>{statusLabel(value)}</option>)}</select></label>
        <label>Target state<StateSelect value={stateFilter} onChange={event => setStateFilter(event.target.value)} /></label>
      </div>
      {error && <div className="auth-error" role="alert">{error}</div>}
      <div className="admin-record-list" aria-live="polite">
        {filteredRequests.map(request => {
          const location = [request.targetDistrict, request.targetState].filter(Boolean).join(', ');
          const matches = getRoutedOrganizations(request);
          const approvedVolunteersInRegion = approvedVolunteers.filter(volunteer => (
            !request.targetState
            || volunteer.serviceStates?.some(stateName => stateName.toLowerCase() === request.targetState.toLowerCase())
            || volunteer.state?.toLowerCase() === request.targetState.toLowerCase()
          ));
          return (
            <article className="admin-record" key={request.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title">
                  <ClipboardList size={18} />
                  <h2>{request.title}</h2>
                  <span className="admin-badge">{request.id}</span>
                  <span className={`admin-badge priority-${(request.priority || 'medium').toLowerCase()}`}>{request.priority || 'Medium'} priority</span>
                </div>
                <p><MapPin size={14} /> {location || 'Location not provided'}{request.sourceState ? ` · From ${request.sourceState}` : ''}</p>
                <div className="admin-badges">
                  <span className={`admin-badge status-${request.status}`}>{statusLabel(request.status)}</span>
                  <span className="admin-badge">{request.type || 'help'}</span>
                  <span className="admin-badge">By {request.requesterName || request.ownerEmail}</span>
                </div>
                {request.description && <p>{request.description}</p>}
                <small>Submitted {new Date(request.createdAt).toLocaleString()}</small>
                {request.status === 'approved' && !request.assignedOrganizationId && (
                  <small>Nearest approved matches: {matches.length ? matches.slice(0, 3).map(item => item.name).join(', ') : 'No approved organization currently serves this region.'}</small>
                )}
              </div>
              <div className="admin-record-controls">
                <label className="admin-field">Update status
                  <select value={request.status} onChange={event => changeStatus(request, event.target.value)}>
                    {statusesFor(request.status).map(value => <option value={value} key={value}>{statusLabel(value)}</option>)}
                  </select>
                </label>
                {request.status === 'pending' && <button className="btn btn-primary" type="button" onClick={() => changeStatus(request, 'approved')}>Approve &amp; Route</button>}
                {request.status !== 'rejected' && request.status !== 'resolved' && (
                  <>
                    <label className="admin-field">Assign approved organization
                      <select value={request.assignedOrganizationId || ''} disabled={request.status === 'pending'} onChange={event => assignOrganization(request, event.target.value)}>
                        <option value="">Not assigned</option>
                        {matches.map(item => <option key={item.id} value={item.id}>{item.name} · {item.city || item.state || 'Region'}</option>)}
                      </select>
                    </label>
                    <label className="admin-field">Assign approved volunteer
                      <select value={request.assignedVolunteerId || ''} disabled={request.status === 'pending'} onChange={event => assignVolunteer(request, event.target.value)}>
                        <option value="">Not assigned</option>
                        {approvedVolunteersInRegion.map(item => <option key={item.id} value={item.id}>{item.name} · {item.state || 'Available'}</option>)}
                      </select>
                    </label>
                  </>
                )}
                <button className="btn btn-outline" type="button" onClick={() => {
                  if (window.confirm(`Delete request ${request.id}?`)) deleteRequest(request.id);
                }}><Trash2 size={15} /> Delete</button>
              </div>
            </article>
          );
        })}
        {filteredRequests.length === 0 && <div className="panel admin-empty">{requests.length ? 'No requests match these filters.' : 'No requests have been submitted yet.'}</div>}
      </div>
    </div>
  );
}
