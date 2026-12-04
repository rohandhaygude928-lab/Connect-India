import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCommunity } from '../context/community.js';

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
  const [resetComplete, setResetComplete] = useState(false);
  const [resetError, setResetError] = useState('');
  const { resetTestData } = useCommunity();

  function updatePreference(id, enabled) {
    setPreferences(current => ({ ...current, [id]: enabled }));
    setSaved(false);
  }

  function resetData() {
    setResetError('');
    setResetComplete(false);
    const confirmed = window.confirm(
      'Reset all registered users, NGOs/organizations, volunteers, and relief requests? This cannot be undone. The default Admin account (dkambresh@gmail.com) and your Admin session will be preserved.',
    );
    if (!confirmed) return;

    try {
      resetTestData();
      setResetComplete(true);
    } catch (error) {
      setResetError(error instanceof Error ? error.message : 'Unable to reset test data.');
    }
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
      <section className="panel reset-test-data-panel">
        <h2>Reset test data</h2>
        <p>Clear locally saved user profiles, NGO/organization registrations, volunteer applications, and relief requests so test emails can register again. Your default Admin account and current Admin session are preserved.</p>
        <button className="btn reset-test-data-button" type="button" onClick={resetData}><Trash2 size={16} /> Reset Test Data</button>
        {resetComplete && <p className="success-banner" role="status">Test data has been cleared. The default Admin account is unchanged.</p>}
        {resetError && <p className="auth-error" role="alert">{resetError}</p>}
      </section>
    </div>
  );
}
