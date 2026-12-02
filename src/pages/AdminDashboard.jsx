import { Bell, Building2, CheckCircle2, ClipboardList, Droplets, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const stats = [
    [ClipboardList, '254', 'Total Requests', '+12 this week', 'blue'],
    [Bell, '48', 'Pending Requests', '+5 needs review', 'amber'],
    [Building2, '48', 'Active NGOs', 'Verified partners', 'green'],
    [Users, '312', 'Total Volunteers', '+18 this month', 'purple'],
    [CheckCircle2, '196', 'Resolved Requests', 'Successfully completed', 'green'],
  ];
  return (
    <div className="dashboard-page">
      <div className="page-title"><div><h1>Dashboard</h1><p>Real-time overview of emergency response activities</p></div><button className="date-button">Oct 2026</button></div>
      <div className="demo-note">Demo workspace: figures and records below are illustrative.</div>
      <div className="stats-grid admin-stats-grid">
        {stats.map(([Icon, value, label, detail, color]) => <article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={21} /></div><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div></article>)}
      </div>
      <div className="dashboard-grid">
        <section className="panel map-panel"><div className="panel-heading"><h3>Live Disaster Map</h3><Link to="/admin/map">View All</Link></div><div className="fake-map">
          <div className="map-search">Search location...</div>
          <span className="map-pin pin-red p1">!</span><span className="map-pin pin-blue p2">+</span><span className="map-pin pin-red p3">!</span><span className="map-pin pin-green p4">✓</span><span className="map-pin pin-yellow p5">+</span>
          <div className="map-labels"><span>Bihar</span><span>Patna</span><span>Gaya</span></div>
        </div></section>
        <section className="panel"><div className="panel-heading"><h3>Recent Requests</h3><Link to="/admin/requests">View All</Link></div>
          <div className="request-list">
            {[['Flood and Water Supply','Purnia, Bihar','High','red'],['Medical Assistance','Madhubani, Bihar','Medium','blue'],['Rescue Support','Patna, Bihar','High','red'],['Shelter Required','Gaya, Bihar','Low','green']].map(([name,place,level,color]) => (
              <article className="request-row" key={name}><div className={`request-icon ${color}`}><Droplets size={18} /></div><div><strong>{name}</strong><span>{place}</span></div><b className={`severity ${color}`}>{level}</b></article>
            ))}
          </div>
        </section>
      </div>
      <div className="dashboard-grid bottom-grid">
        <section className="panel"><div className="panel-heading"><h3>NGO Assignment Status</h3></div><div className="assignment-bars">{[['Accepted',76,'green'],['In Progress',58,'blue'],['Pending',32,'amber']].map(([name,v,color]) => <div key={name}><div><span>{name}</span><strong>{v}%</strong></div><div className="bar"><i className={color} style={{width:`${v}%`}} /></div></div>)}</div></section>
        <section className="panel"><div className="panel-heading"><h3>Recent Activity</h3></div><div className="activity-list"><p><CheckCircle2 size={16} /> Request CI-4821 marked resolved</p><p><Building2 size={16} /> Sahyadri Hospital accepted assignment</p><p><Users size={16} /> 3 new volunteer registrations</p></div></section>
      </div>
    </div>
  );
}
