import { useState } from 'react';
import { Building2, MapPin, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import LiveLocationControl from '../components/LiveLocationControl.jsx';
import { StateSelect } from '../components/StateFields.jsx';
import { useCommunity } from '../context/community.js';
import { distanceInKilometers } from '../services/location.js';

export default function Organizations() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [service, setService] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [liveLocation, setLiveLocation] = useState(null);
  const { organizations } = useCommunity();
  const registeredOrganizations = organizations;
  const services = [...new Set(registeredOrganizations.flatMap(organization => (
    [...(organization.focusAreas || []), ...(typeof organization.services === 'string' ? organization.services.split(',').map(item => item.trim()).filter(Boolean) : [])]
  )))];
  const filteredOrganizations = registeredOrganizations.filter(organization => (
    [organization.name, organization.city, organization.district, organization.state, organization.services]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
    && (!service || organization.focusAreas?.includes(service) || organization.services?.split(',').some(item => item.trim() === service))
    && (!stateFilter || organization.state === stateFilter || organization.serviceStates?.includes(stateFilter))
  ));
  const orderedOrganizations = [...filteredOrganizations].sort((first, second) => {
    if (!liveLocation) return 0;
    const servesLiveState = organization => organization.state === liveLocation.state
      || organization.serviceStates?.includes(liveLocation.state);
    const stateDifference = Number(servesLiveState(second)) - Number(servesLiveState(first));
    if (stateDifference) return stateDifference;
    return distanceInKilometers(liveLocation, first) - distanceInKilometers(liveLocation, second);
  });
  const nearestOrganizationId = liveLocation
    ? orderedOrganizations.find(organization => (
      Number.isFinite(distanceInKilometers(liveLocation, organization))
      || (liveLocation.state && (organization.state === liveLocation.state || organization.serviceStates?.includes(liveLocation.state)))
    ))?.id
    : '';

  return (
    <div className="form-page organizations-page">
      <div className="page-hero compact"><div><span>Verified response network</span><h1>Organizations</h1><p>Explore organizations in the CONNECT INDIA coordination network.</p></div></div>
      {registeredOrganizations.some(organization => organization.latitude && organization.longitude) && (
        <div className="organizations-mobile-map"><p>Open the live map to view registered organization locations.</p></div>
      )}
      <div className="organization-tools">
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search organization or district" />
        <select value={service} onChange={event => setService(event.target.value)}><option value="">All services</option>{services.map(item => <option key={item}>{item}</option>)}</select>
        <StateSelect aria-label="Filter organizations by state or union territory" value={stateFilter} onChange={event => setStateFilter(event.target.value)} />
        <LiveLocationControl className="organizations-live-location" onLocation={setLiveLocation} />
      </div>
      <div className="organization-grid">
        {orderedOrganizations.map(organization => {
          const location = [organization.city, organization.district, organization.state].filter(Boolean).join(', ');
          const distance = liveLocation ? distanceInKilometers(liveLocation, organization) : Number.POSITIVE_INFINITY;
          return (
            <article className={`organization-card${organization.id === nearestOrganizationId ? ' nearest-organization' : ''}`} key={organization.id}>
              <div className="organization-logo"><Building2 /></div>
              <span className="verified"><ShieldCheck size={14} /> {organization.id === nearestOrganizationId ? 'Nearest match' : 'Verified'}</span>
              <h2>{organization.name}</h2>
              {location && <p><MapPin size={14} />{location}</p>}
              {Number.isFinite(distance) && <small>{distance.toFixed(1)} km away</small>}
              {organization.services && <small>{organization.services}</small>}
              {organization.email && <a className="btn btn-outline" href={`mailto:${encodeURIComponent(organization.email)}`}>Contact Organization</a>}
            </article>
          );
        })}
        {filteredOrganizations.length === 0 && (
          <div className="panel admin-empty organization-empty">
            {registeredOrganizations.length === 0 ? 'No organizations have registered yet.' : 'No organizations match your search.'}
          </div>
        )}
      </div>
    </div>
  );
}
