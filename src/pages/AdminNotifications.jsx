import { useState } from 'react';
import { Bell, Check } from 'lucide-react';

const initialNotifications = [
  { id: 'notification-1', title: 'Urgent request needs verification', detail: 'CI-4821 · Flood and Water Supply · Ramnagar, Purnia', time: '5 minutes ago', read: false },
  { id: 'notification-2', title: 'Organization submitted registration documents', detail: 'Bihar Relief Team · Purnia', time: '28 minutes ago', read: false },
  { id: 'notification-3', title: 'Volunteer assignment accepted', detail: 'CI-4817 · Medical Assistance · Madhubani', time: '1 hour ago', read: true },
];

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const unreadCount = notifications.filter(notification => !notification.read).length;

  function markRead(id) {
    setNotifications(current => current.map(notification => (
      notification.id === id ? { ...notification, read: true } : notification
    )));
  }

  function markAllRead() {
    setNotifications(current => current.map(notification => ({ ...notification, read: true })));
  }

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Notifications</h1>
          <p>{unreadCount} unread operational updates.</p>
        </div>
        <button className="btn btn-outline" type="button" onClick={markAllRead} disabled={unreadCount === 0}>Mark all read</button>
      </div>
      <div className="demo-note">Demo notifications are illustrative.</div>
      <div className="admin-record-list">
        {notifications.map(notification => (
          <article className={`admin-record admin-notification${notification.read ? ' is-read' : ''}`} key={notification.id}>
            <div className="admin-record-copy">
              <div className="admin-record-title">
                <Bell size={17} aria-hidden="true" />
                <h2>{notification.title}</h2>
                {!notification.read && <span className="admin-badge status-pending">New</span>}
              </div>
              <p>{notification.detail}</p>
              <small>{notification.time}</small>
            </div>
            {!notification.read && (
              <button className="btn btn-ghost" type="button" onClick={() => markRead(notification.id)}>
                <Check size={15} /> Mark read
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
