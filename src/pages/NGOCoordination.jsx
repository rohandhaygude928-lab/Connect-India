import { Link } from 'react-router-dom';
import { Building2, ClipboardList, MapPin } from 'lucide-react';
import { useCommunity } from '../context/community.js';

export default function NGOCoordination() {
  const { requests, getRoutedOrganizations } = useCommunity();
  const routedRequests = requests.filter(request => ['approved', 'assigned', 'in_progress'].includes(request.status));

  return (
    <div className="dashboard-page coordination-page">
      <div className="page-title"><div><h1>Cross-state Relief Routing</h1><p>Approved requests are matched to verified organizations serving the affected region.</p></div><Link className="btn btn-primary" to="/admin/requests">Review requests</Link></div>
      <div className="admin-record-list">
        {routedRequests.map(request => {
          const matches = getRoutedOrganizations(request);
          return (
            <article className="admin-record" key={request.id}>
              <div className="admin-record-copy">
                <div className="admin-record-title"><ClipboardList size={18} /><h2>{request.title}</h2><span className={`admin-badge status-${request.status}`}>{request.status.replaceAll('_', ' ')}</span></div>
                <p><MapPin size={14} /> {[request.targetDistrict, request.targetState].filter(Boolean).join(', ') || 'Target location pending'}{request.sourceState ? ` · Offered from ${request.sourceState}` : ''}</p>
                <small>{request.id} · {request.priority} priority · {request.type}</small>
              </div>
              <div className="admin-record-copy routed-match-list">
                <strong>Approved regional organizations</strong>
                {matches.map(organization => <p key={organization.id}><Building2 size={15} />{organization.name} · {[organization.city, organization.state].filter(Boolean).join(', ')}</p>)}
                {!matches.length && <small>No approved organization currently serves the target state.</small>}
              </div>
            </article>
          );
        })}
        {!routedRequests.length && <div className="panel admin-empty">No approved relief requests are currently ready for routing.</div>}
      </div>
    </div>
  );
}
