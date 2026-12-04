import { useState } from 'react';
import { Building2, MapPin, ShieldCheck } from 'lucide-react';

export default function Organizations() {
  const [query,setQuery]=useState('');
  const orgs=[
    ['Sahyadri Hospital','Madhubani','Medical & Rescue'],
    ['Red Cross Society','Patna','Medical & Shelter'],
    ['Bihar Relief Team','Purnia','Flood & Food'],
  ];
  return (
    <div className="form-page organizations-page">
      <div className="page-hero compact"><div><span>Verified response network</span><h1>Organizations</h1><p>Explore organizations in the CONNECT INDIA coordination network.</p></div></div>
      <div className="organizations-mobile-map"><div className="mobile-map-pin red-pin">1</div><div className="mobile-map-pin blue-pin">2</div><div className="mobile-map-pin green-pin">3</div><div className="mobile-map-pin gold-pin">4</div></div>
      <div className="organization-tools"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search organization or district"/><select><option>All services</option><option>Medical</option><option>Flood</option><option>Shelter</option></select></div>
      <div className="organization-grid">{orgs.filter(o=>o.join(' ').toLowerCase().includes(query.toLowerCase())).map(([name,place,services])=> <article className="organization-card" key={name}><div className="organization-logo"><Building2/></div><span className="verified"><ShieldCheck size={14}/> Verified</span><h2>{name}</h2><p><MapPin size={14}/>{place}, Bihar</p><small>{services}</small><button className="btn btn-outline">View Organization</button></article>)}</div>
    </div>
  );
}
