import { useState } from 'react';
import { Check, Clock3, Truck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

const steps = [
  ['Request Submitted', Check],
  ['Admin Review', Clock3],
  ['Organization Assigned', Truck],
  ['Help in progress', Clock3],
  ['Completed', UserCheck],
];

export default function RequestStatus() {
  const { user } = useAuth();
  const { requests, organizations, cancelRequest } = useCommunity();
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');
  const ownRequests = requests.filter(request => request.ownerEmail === user?.email?.toLowerCase());
  const selectedRequest = ownRequests.find(request => request.id === selectedId) || ownRequests[0];
  const assignedOrganization = organizations.find(item => item.id === selectedRequest?.assignedOrganizationId);
  const progressIndex = selectedRequest?.status === 'resolved' ? 4
    : selectedRequest?.status === 'in_progress' ? 3
      : selectedRequest?.status === 'assigned' ? 2
        : selectedRequest?.status === 'approved' ? 1
          : 0;

  function handleCancel() {
    setError('');
    try {
      cancelRequest(selectedRequest.id);
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'Unable to cancel this request.');
    }
  }

  return (
    <div className="form-page status-page">
      <div className="page-hero compact"><div><span>Request tracking</span><h1>Your Relief Requests</h1><p>Follow the review and dispatch status of requests submitted from your account.</p></div></div>
      {ownRequests.length > 0 && (
        <label className="request-tracking-select">Select request
          <select value={selectedRequest.id} onChange={event => setSelectedId(event.target.value)}>
            {ownRequests.map(request => <option value={request.id} key={request.id}>{request.id} · {request.title}</option>)}
          </select>
        </label>
      )}
      {!selectedRequest ? <section className="tracking-card admin-empty">You have not submitted any requests yet.</section> : (
        <section className="tracking-card">
          <div className="tracking-header">
            <div><small>Request {selectedRequest.id}</small><h2>{selectedRequest.title}</h2><p>{[selectedRequest.targetDistrict, selectedRequest.targetState].filter(Boolean).join(', ') || 'Location pending'}</p></div>
            <span className={`status-pill ${selectedRequest.status === 'rejected' || selectedRequest.status === 'cancelled' ? 'urgent' : ''}`}>{selectedRequest.status.replaceAll('_', ' ')}</span>
          </div>
          {['rejected', 'cancelled'].includes(selectedRequest.status)
            ? <div className="auth-error" role="status">This request was {selectedRequest.status}. Contact support if you need additional help.</div>
            : <div className="tracking-list">{steps.map(([title, Icon], index) => {
              const isComplete = selectedRequest.status === 'resolved' || index < progressIndex || (index === 0 && progressIndex >= 0);
              const isCurrent = selectedRequest.status !== 'resolved' && index === progressIndex + 1;
              const timestamp = index === 0 ? selectedRequest.createdAt : selectedRequest.updatedAt;
              return <article className={isComplete ? 'done' : isCurrent ? 'current' : ''} key={title}>
                <div className="tracking-icon"><Icon size={17} /></div>
                <div><strong>{title}</strong><span>{isComplete ? 'Completed' : isCurrent ? 'Current step' : 'Pending'}{timestamp && index === progressIndex ? ` · ${new Date(timestamp).toLocaleString()}` : ''}</span></div>
              </article>;
            })}</div>}
          {assignedOrganization && <p className="tracking-assignee">Assigned organization: <strong>{assignedOrganization.name}</strong></p>}
          {selectedRequest.assignedVolunteerEmail && <p className="tracking-assignee">A verified volunteer has been assigned to assist.</p>}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <div className="request-step-actions">
            {assignedOrganization?.phone
              ? <a className="btn btn-primary" href={`tel:${encodeURIComponent(assignedOrganization.phone)}`}>Call Organization</a>
              : <button className="btn btn-primary" type="button" disabled>Organization not assigned</button>}
            {['pending', 'approved'].includes(selectedRequest.status) && <button className="btn btn-outline" type="button" onClick={handleCancel}>Cancel Request</button>}
          </div>
        </section>
      )}
    </div>
  );
}
