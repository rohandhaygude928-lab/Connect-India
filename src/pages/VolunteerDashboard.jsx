import { useState } from 'react';
import { ClipboardList, MapPin, ShieldCheck } from 'lucide-react';
import DigitalIdCard from '../components/DigitalIdCard.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

export default function VolunteerDashboard() {
  const { user, updateProfile } = useAuth();
  const { volunteerApplications, getVolunteerTasks, updateResponderRequest } = useCommunity();
  const [error, setError] = useState('');
  const application = volunteerApplications.find(item => item.email === user?.email?.toLowerCase() && item.status === 'approved');
  const tasks = application ? getVolunteerTasks(application) : [];

  function updateTask(id, status) {
    setError('');
    try {
      updateResponderRequest(id, status);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update this task.');
    }
  }

  if (!application) {
    return <div className="dashboard-page"><section className="panel admin-empty">Your approved volunteer application could not be found. Contact an administrator to restore access.</section></div>;
  }

  return (
    <div className="dashboard-page volunteer-dashboard">
      <div className="page-title"><div><h1>Volunteer Dashboard</h1><p><ShieldCheck size={16} /> Verified volunteer · {application.state || 'Region not provided'}</p></div><span className="admin-badge status-approved">Approved</span></div>
      <DigitalIdCard
        name={application.name || user?.name}
        role="Volunteer"
        email={application.email}
        phone={application.phone || user?.phone}
        identifier={application.volunteerId || user?.volunteerId || application.email}
        identifierLabel={application.volunteerId || user?.volunteerId ? 'Volunteer ID' : 'Account Email'}
        region={[
          application.city,
          application.district,
          application.state,
          ...(Array.isArray(application.serviceStates) ? application.serviceStates : []),
        ].filter((value, index, list) => value && list.indexOf(value) === index).join(', ')}
        readiness={application.availability}
        photo={user?.idPhoto}
        onPhotoChange={photo => updateProfile({ idPhoto: photo })}
      />
      {error && <div className="auth-error" role="alert">{error}</div>}
      <section className="panel volunteer-task-list">
        <div className="panel-heading"><h3><ClipboardList size={18} /> Assigned relief tasks</h3><span>{tasks.length} task(s)</span></div>
        {tasks.map(task => (
          <article className="admin-record" key={task.id}>
            <div className="admin-record-copy">
              <div className="admin-record-title"><ClipboardList size={18} /><h2>{task.title}</h2><span className={`admin-badge status-${task.status}`}>{task.status.replaceAll('_', ' ')}</span></div>
              <p><MapPin size={14} /> {[task.targetDistrict, task.targetState].filter(Boolean).join(', ') || 'Location pending'}</p>
              <small>{task.id} · {task.priority} priority · {task.type}</small>
              <p>{task.description || 'No additional task details.'}</p>
              {task.phone && <a href={`tel:${encodeURIComponent(task.phone)}`}>Contact requester</a>}
            </div>
            <div className="admin-record-controls">
              {task.status === 'assigned' && <button className="btn btn-primary" type="button" onClick={() => updateTask(task.id, 'in_progress')}>Start task</button>}
              {task.status === 'in_progress' && <button className="btn btn-primary" type="button" onClick={() => updateTask(task.id, 'resolved')}>Mark completed</button>}
            </div>
          </article>
        ))}
        {!tasks.length && <div className="admin-empty">No relief tasks have been assigned to you yet.</div>}
      </section>
    </div>
  );
}
