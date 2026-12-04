import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useCommunity } from '../context/community.js';

export default function AdminNotifications() {
  const [readIds, setReadIds] = useState([]);
  const { organizations, volunteerApplications, requests } = useCommunity();
  const notifications = [
    ...organizations.map(record => ({ id: record.id, name: record.name, kind: 'organization registration', status: record.status, createdAt: record.createdAt, city: record.city, district: record.district, state: record.state })),
    ...volunteerApplications.map(record => ({ id: record.id, name: record.name, kind: 'volunteer application', status: record.status, createdAt: record.createdAt, city: record.city, district: record.district, state: record.state })),
    ...requests.map(record => ({ id: record.id, name: record.title, kind: 'relief request', status: record.status, createdAt: record.createdAt, city: record.targetCity, district: record.targetDistrict, state: record.targetState })),
  ].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  const unreadCount = notifications.filter(notification => !readIds.includes(notification.id)).length;

  function markRead(id) {
    setReadIds(current => current.includes(id) ? current : [...current, id]);
  }

  function markAllRead() {
    setReadIds(notifications.map(notification => notification.id));
  }

  return (
    <div className="dashboard-page">
      <div className="page-title"><div><h1>Notifications</h1><p>{unreadCount} unread registration or request update(s).</p></div><button className="btn btn-outline" type="button" onClick={markAllRead} disabled={unreadCount === 0}>Mark all read</button></div>
      <div className="admin-record-list">
        {notifications.map(notification => {
          const isRead = readIds.includes(notification.id);
          const location = [notification.city, notification.district, notification.state].filter(Boolean).join(', ');
          return (
            <article className={`admin-record admin-notification${isRead ? ' is-read' : ''}`} key={`${notification.kind}-${notification.id}`}>
              <div className="admin-record-copy">
                <div className="admin-record-title"><Bell size={17} aria-hidden="true" /><h2>{notification.name}</h2><span className={`admin-badge status-${notification.status}`}>{notification.kind} · {notification.status}</span>{!isRead && <span className="admin-badge status-pending">New</span>}</div>
                {location && <p>{location}</p>}
                <small>{new Date(notification.createdAt).toLocaleString()}</small>
              </div>
              {!isRead && <button className="btn btn-ghost" type="button" onClick={() => markRead(notification.id)}><Check size={15} /> Mark read</button>}
            </article>
          );
        })}
        {notifications.length === 0 && <div className="panel admin-empty">No organization, volunteer, or relief request updates yet.</div>}
      </div>
    </div>
  );
}
