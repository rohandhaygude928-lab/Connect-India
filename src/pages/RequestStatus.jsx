import { Check, Clock3, Truck, UserCheck } from 'lucide-react';

export default function RequestStatus() {
  const steps=[
    ['Request Submitted','Completed',Check],['Under Verification','Completed',Check],['NGO Being Contacted','Completed',Check],
    ['NGO Assigned','In progress',Truck],['Assistance in Progress','Pending',Clock3],['Request Resolved','Pending',UserCheck],
  ];
  return (
    <div className="form-page status-page">
      <div className="page-hero compact"><div><span>Request tracking</span><h1>Relief in Progress</h1><p>Request ID: CI-4821 · Flood and Water Supply</p></div></div>
      <section className="tracking-card"><div className="tracking-header"><div><small>Current Status</small><h2>NGO Assigned</h2></div><span className="status-pill urgent">Active</span></div><div className="tracking-list">{steps.map(([title,state,I],i)=><article className={i<3?'done':i===3?'current':''} key={title}><div className="tracking-icon"><I size={17}/></div><div><strong>{title}</strong><span>{state}</span></div></article>)}</div><button className="btn btn-primary form-submit">Call Coordination Team</button></section>
    </div>
  );
}
