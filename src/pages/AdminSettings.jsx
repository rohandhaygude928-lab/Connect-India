import { useState } from 'react';

const settingOptions = [
  { id: 'urgentRequests', label: 'Urgent request alerts', description: 'Notify the admin team when a high-priority request is submitted.' },
  { id: 'organizationReviews', label: 'Organization verification updates', description: 'Notify the admin team when an organization submits documents.' },
  { id: 'volunteerAssignments', label: 'Volunteer assignment updates', description: 'Notify the admin team when an assignment changes.' },
];

export default function AdminSettings() {
  const [preferences, setPreferences] = useState({
    urgentRequests: true,
    organizationReviews: true,
    volunteerAssignments: false,
  });
  const [saved, setSaved] = useState(false);

  function updatePreference(id, enabled) {
    setPreferences(current => ({ ...current, [id]: enabled }));
    setSaved(false);
  }

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <div>
          <h1>Settings</h1>
          <p>Configure operational notification preferences for this page session.</p>
        </div>
      </div>
      <div className="demo-note">Demo settings are not persisted to a server.</div>
      <section className="panel">
        <h2>Admin notifications</h2>
        <div className="admin-settings-list">
          {settingOptions.map(option => (
            <label className="admin-setting" key={option.id}>
              <span>
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </span>
              <input
                type="checkbox"
                checked={preferences[option.id]}
                onChange={event => updatePreference(option.id, event.target.checked)}
              />
            </label>
          ))}
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setSaved(true)}>Save preferences</button>
        {saved && <p className="success-banner" role="status">Preferences saved on this page.</p>}
      </section>
    </div>
  );
}
