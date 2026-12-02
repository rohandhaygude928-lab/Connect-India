import { useState } from 'react';
import { Building2, MapPin, Phone, Search, ShieldCheck } from 'lucide-react';

export default function NGOCoordination() {
  const [query, setQuery] = useState('');
  const [assigned, setAssigned] = useState('');
  const [progress, setProgress] = useState({});
  const [contactMessage, setContactMessage] = useState('');
  const ngos = [
    ['Sahyadri Hospital','Pune','Shivajinagar','Medical, Rescue','0.8 km','Verified'],
    ['Red Cross Society','Patna','Gandhi Maidan','Medical, Shelter','3.1 km','Verified'],
    ['Bihar Relief Team','Purnia','Ramnagar','Flood, Food','11 km','Pending verification'],
  ];
  const filteredNgos = ngos.filter(([name, district, village, services]) => (
    [name, district, village, services].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ));
  const progressOptions = ['Awaiting Assignment', 'Assigned', 'Accepted', 'In Progress', 'Completed'];

  function assignNgo(name) {
    const isAssigned = assigned === name;
    setAssigned(isAssigned ? '' : name);
    setProgress(current => ({ ...current, [name]: isAssigned ? 'Awaiting Assignment' : 'Assigned' }));
  }

  return (
    <div className="dashboard-page coordination-page">
      <div className="page-title"><div><h1>NGO Coordination</h1><p>Find response partners, assign support, and track operational progress.</p></div></div>
      <div className="demo-note">Demo records: assignments and progress updates are local; no organization is contacted.</div>
      <div className="coordination-grid">
        <section className="panel request-panel"><div className="panel-heading"><h3>Emergency Request</h3><span className="status-pill urgent">Urgent</span></div><div className="coordination-request"><small>REQUEST ID</small><strong>CI-4821</strong><h2>Flood and Water Supply</h2><p><MapPin size={15} /> Ramnagar, Purnia, Bihar</p><p>25 affected people require drinking water and temporary shelter.</p><label className="admin-field">Response progress<select value={progress['CI-4821'] || 'Pending'} onChange={event => setProgress(current => ({ ...current, 'CI-4821': event.target.value }))}>{['Pending', 'Assigned', 'Accepted', 'In Progress', 'Completed'].map(status => <option key={status}>{status}</option>)}</select></label></div></section>
        <section className="panel">
          <div className="panel-heading"><h3>Nearby Organizations</h3></div>
          <label className="mini-search admin-ngo-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search district, village, or NGO" /></label>
          {filteredNgos.map(([name,district,village,services,distance,verification]) => (
            <article className="ngo-row" key={name}>
              <div className="ngo-logo"><Building2 size={20} /></div>
              <div className="ngo-info">
                <div><strong>{name}</strong><span className={verification === 'Verified' ? '' : 'admin-ngo-pending'}><ShieldCheck size={13} /> {verification}</span></div>
                <p><MapPin size={13} /> {village}, {district} · {distance}</p>
                <small>{services}</small>
              </div>
              <div className="ngo-actions">
                <button type="button" title={`Contact ${name}`} aria-label={`Contact ${name}`} onClick={() => setContactMessage(`Contact action prepared for ${name}; no call was placed in this demo.`)}><Phone size={16} /></button>
                <button disabled={verification !== 'Verified'} onClick={() => assignNgo(name)} className={assigned === name ? 'assigned' : ''}>{assigned === name ? 'Assigned' : 'Assign'}</button>
                <select aria-label={`Update ${name} progress`} value={progress[name] || 'Awaiting Assignment'} onChange={event => setProgress(current => ({ ...current, [name]: event.target.value }))}>
                  {progressOptions.map(status => <option key={status}>{status}</option>)}
                </select>
              </div>
            </article>
          ))}
          {filteredNgos.length === 0 && <div className="admin-empty">No nearby organizations match your search.</div>}
          {contactMessage && <p className="success-banner" role="status">{contactMessage}</p>}
        </section>
      </div>
    </div>
  );
}
