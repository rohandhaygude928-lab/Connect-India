import { useState } from 'react';
import { ClipboardList, Clock3, CheckCircle2, MapPin, Upload } from 'lucide-react';

export default function NGODashboard() {
  const [response, setResponse] = useState('Pending');
  return (
    <div className="dashboard-page ngo-dashboard">
      <div className="page-title"><div><h1>NGO Dashboard</h1><p>Manage assigned requests and submit progress updates</p></div></div>
      <div className="demo-note">Demo NGO workspace: assignment actions are illustrative.</div>
      <div className="stats-grid ngo-stats">
        {[['4','Assigned','blue',ClipboardList],['2','In Progress','amber',Clock3],['12','Resolved','green',CheckCircle2]].map(([v,l,c,I]) => <article className="stat-card" key={l}><div className={`stat-icon ${c}`}><I size={21}/></div><div><small>{l}</small><strong>{v}</strong></div></article>)}
      </div>
      <section className="panel ngo-request-card"><div className="panel-heading"><h3>Assigned Emergency Request</h3><span className="status-pill urgent">{response}</span></div><div className="ngo-request-detail"><div><small>CI-4821 · Flood</small><h2>Flood and Drinking Water Supply</h2><p><MapPin size={15}/> Purnia, Bihar</p></div><div className="ngo-response-actions"><button onClick={() => setResponse('Accepted')} className="accept">Accept</button><button onClick={() => setResponse('Rejected')} className="reject">Reject</button></div></div><div className="progress-update"><h3>Submit Progress</h3><div className="form-grid"><label>Current Status<select><option>Help in progress</option><option>Supplies delivered</option><option>Completed</option></select></label><label>Update<input placeholder="Add progress details" /></label></div><label className="upload-inline"><Upload size={18}/> Upload photos or videos<input type="file" multiple /></label><button className="btn btn-primary">Submit update</button></div></section>
    </div>
  );
}
