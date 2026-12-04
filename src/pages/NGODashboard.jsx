import { useState } from 'react';
import { Building2, CheckCircle2, ClipboardList, Clock3, MapPin } from 'lucide-react';
import LiveLocationControl from '../components/LiveLocationControl.jsx';
import { StateMultiSelect, StateSelect } from '../components/StateFields.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

function listFromField(value) {
  return value.split(',').map(item => item.trim()).filter(Boolean);
}

export default function NGODashboard() {
  const { user } = useAuth();
  const { organizations, getOrganizationRequests, updateOrganization, acceptRoutedRequest, updateResponderRequest } = useCommunity();
  const organization = organizations.find(item => item.ownerEmail === user?.email?.toLowerCase());
  const routedRequests = organization ? getOrganizationRequests(organization) : [];
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [profileLocation, setProfileLocation] = useState(() => ({
    city: organization?.city || '',
    district: organization?.district || '',
    state: organization?.state || '',
    latitude: organization?.latitude || '',
    longitude: organization?.longitude || '',
  }));
  const [serviceStates, setServiceStates] = useState(organization?.serviceStates || []);
  const stats = [
    [routedRequests.filter(item => item.status === 'assigned').length, 'Assigned', 'blue', ClipboardList],
    [routedRequests.filter(item => item.status === 'in_progress').length, 'In Progress', 'amber', Clock3],
    [routedRequests.filter(item => item.status === 'resolved').length, 'Resolved', 'green', CheckCircle2],
  ];

  function saveProfile(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError('');
    setNotice('');
    try {
      updateOrganization(organization.id, {
        city: String(formData.get('city')).trim(),
        district: String(formData.get('district')).trim(),
        state: String(formData.get('state')).trim(),
        latitude: String(formData.get('latitude') || '').trim(),
        longitude: String(formData.get('longitude') || '').trim(),
        focusAreas: listFromField(String(formData.get('focusAreas') || '')),
        serviceStates: formData.getAll('serviceStates').map(value => String(value).trim()).filter(Boolean),
        reliefReadiness: String(formData.get('reliefReadiness')),
      });
      setNotice('Organization profile updated.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save organization profile.');
    }
  }

  function applyLiveLocation(location) {
    if (!location) return;
    setProfileLocation(current => ({
      ...current,
      city: location.city || current.city,
      district: location.district || current.district,
      state: location.state || current.state,
      latitude: String(location.latitude ?? current.latitude),
      longitude: String(location.longitude ?? current.longitude),
    }));
    if (location.state) setServiceStates(current => current.length ? current : [location.state]);
  }

  function accept(id) {
    setError('');
    try {
      acceptRoutedRequest(id);
    } catch (acceptError) {
      setError(acceptError instanceof Error ? acceptError.message : 'Unable to accept this request.');
    }
  }

  function updateStatus(id, status) {
    setError('');
    try {
      updateResponderRequest(id, status);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update request status.');
    }
  }

  return (
    <div className="dashboard-page ngo-dashboard">
      <div className="page-title"><div><h1>{organization?.name || 'Organization Dashboard'}</h1><p>Manage routed requests and your approved relief service areas.</p></div><span className="admin-badge status-approved">Verified organization</span></div>
      <div className="stats-grid ngo-stats">
        {stats.map(([value, label, color, Icon]) => <article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={21} /></div><div><small>{label}</small><strong>{value}</strong></div></article>)}
      </div>
      {error && <div className="auth-error" role="alert">{error}</div>}
      {notice && <div className="success-banner" role="status">{notice}</div>}
      <section className="panel ngo-request-card">
        <div className="panel-heading"><h3>Routed relief requests</h3><span>{routedRequests.length} matching request(s)</span></div>
        <div className="admin-record-list">
          {routedRequests.map(request => (
            <article className="admin-record" key={request.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title"><ClipboardList size={18} /><h2>{request.title}</h2><span className={`admin-badge status-${request.status}`}>{request.status.replaceAll('_', ' ')}</span></div>
                <p><MapPin size={14} /> {[request.targetDistrict, request.targetState].filter(Boolean).join(', ') || 'Location pending'}{request.sourceState ? ` · Offered from ${request.sourceState}` : ''}</p>
                <small>{request.id} · {request.priority} priority · {request.type}</small>
                <p>{request.description || 'No additional description provided.'}</p>
              </div>
              <div className="admin-record-controls">
                {request.status === 'approved' && !request.assignedOrganizationId && <button className="btn btn-primary" type="button" onClick={() => accept(request.id)}>Accept request</button>}
                {request.assignedOrganizationId === organization.id && request.status === 'assigned' && <button className="btn btn-primary" type="button" onClick={() => updateStatus(request.id, 'in_progress')}>Start response</button>}
                {request.assignedOrganizationId === organization.id && request.status === 'in_progress' && <button className="btn btn-primary" type="button" onClick={() => updateStatus(request.id, 'resolved')}>Mark resolved</button>}
              </div>
            </article>
          ))}
          {!routedRequests.length && <div className="panel admin-empty">No approved requests currently match your service area.</div>}
        </div>
      </section>
      <section className="panel organization-profile-panel">
        <div className="panel-heading"><h3><Building2 size={18} /> Organization profile &amp; readiness</h3><span className="admin-badge status-approved">Approved</span></div>
        <form className="form-grid" onSubmit={saveProfile}>
          <label>City<input name="city" value={profileLocation.city} onChange={event => setProfileLocation(current => ({ ...current, city: event.target.value }))} /></label>
          <label>District<input name="district" value={profileLocation.district} onChange={event => setProfileLocation(current => ({ ...current, district: event.target.value }))} /></label>
          <label>Base state<StateSelect name="state" value={profileLocation.state} onChange={event => setProfileLocation(current => ({ ...current, state: event.target.value }))} /></label>
          <label>Relief readiness<select name="reliefReadiness" defaultValue={organization?.reliefReadiness || 'Available'}><option>Available</option><option>Limited capacity</option><option>Currently deployed</option></select></label>
          <label className="full">Focus areas<input name="focusAreas" defaultValue={(organization?.focusAreas || []).join(', ')} placeholder="Medical, food, rescue..." /></label>
          <LiveLocationControl className="full" onLocation={applyLiveLocation} />
          <label className="full">States served<StateMultiSelect name="serviceStates" value={serviceStates} onChange={event => setServiceStates(Array.from(event.target.selectedOptions, option => option.value))} /></label>
          <small className="state-select-hint full">Select every state or union territory your organization serves.</small>
          <label>Latitude<input name="latitude" type="number" step="any" min="-90" max="90" value={profileLocation.latitude} onChange={event => setProfileLocation(current => ({ ...current, latitude: event.target.value }))} /></label>
          <label>Longitude<input name="longitude" type="number" step="any" min="-180" max="180" value={profileLocation.longitude} onChange={event => setProfileLocation(current => ({ ...current, longitude: event.target.value }))} /></label>
          <button className="btn btn-primary">Save profile</button>
        </form>
      </section>
    </div>
  );
}
