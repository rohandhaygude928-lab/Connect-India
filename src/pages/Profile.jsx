import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, HeartHandshake, MapPin, Settings, LogOut, ClipboardList } from 'lucide-react';
import { StateSelect } from '../components/StateFields.jsx';
import { hasRole, normalizeRole, useAuth } from '../context/auth.js';

function getProfileFields(user) {
  return {
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: user?.city || '',
    district: user?.district || '',
    state: user?.state || '',
    country: user?.country || '',
    location: user?.location || '',
  };
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getProfileFields(user));
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const isAdmin = hasRole(user, 'Admin');
  const displayRole = normalizeRole(user?.role) || '';
  const location = profile.location || [profile.district || profile.city, profile.state].filter(Boolean).join(', ');

  function updateField(event) {
    const { name, value } = event.target;
    setProfile(current => ({ ...current, [name]: value }));
  }

  function cancelEdit() {
    setProfile(getProfileFields(user));
    setError('');
    setEditing(false);
  }

  function saveProfile(event) {
    event.preventDefault();
    setError('');
    try {
      const updatedUser = updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        city: profile.city.trim(),
        district: profile.district.trim(),
        state: profile.state.trim(),
        country: profile.country.trim(),
        location: profile.location.trim(),
      });
      setProfile(getProfileFields(updatedUser));
      setEditing(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save profile changes.');
    }
  }

  async function handleLogout() {
    setLogoutError('');
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (logoutFailure) {
      setLogoutError(logoutFailure instanceof Error ? logoutFailure.message : 'Unable to log out.');
    }
  }

  return (
    <div className="form-page profile-page">
      <div className="profile-header">
        <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase() || ''}</div>
        <div>
          <h1>{user?.name || ''}</h1>
          <p>{displayRole}{location ? ` · ${location}` : ''}</p>
        </div>
        <button className="btn btn-outline" type="button" onClick={editing ? cancelEdit : () => setEditing(true)}>
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>
      <div className="profile-grid">
        <form className="form-card" onSubmit={saveProfile}>
          <h2>Profile Information</h2>
          <div className="form-grid">
            <label>
              Full Name
              <input name="name" required value={profile.name} onChange={updateField} readOnly={!editing || isAdmin} />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" value={profile.phone} onChange={updateField} readOnly={!editing} />
            </label>
            <label className="full">
              Email
              <input name="email" required type="email" value={profile.email} onChange={updateField} readOnly={!editing || isAdmin} />
            </label>
            <label>
              City
              <input name="city" value={profile.city} onChange={updateField} readOnly={!editing} />
            </label>
            <label>
              District
              <input name="district" value={profile.district} onChange={updateField} readOnly={!editing} />
            </label>
            <label>
              State
              <StateSelect name="state" value={profile.state} onChange={updateField} disabled={!editing} />
            </label>
            <label>
              Country
              <input name="country" value={profile.country} onChange={updateField} readOnly={!editing} />
            </label>
            {editing && <label className="full">Location<input name="location" value={profile.location} onChange={updateField} /></label>}
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          {editing && <button className="btn btn-primary form-submit" type="submit">Save Changes</button>}
        </form>
        <aside className="profile-menu">
          <Link to="/track"><ClipboardList />My Requests</Link>
          <Link to="/donate"><HeartHandshake />My Contributions</Link>
          <Link to="/track"><Bell />Notifications</Link>
          <button type="button" onClick={() => setEditing(true)}><Settings />Settings / Edit Profile</button>
          {displayRole === 'Volunteer' && <Link to="/volunteer/dashboard"><MapPin />Digital Volunteer ID</Link>}
          <button type="button" onClick={handleLogout}><LogOut />Logout</button>
          {logoutError && <p className="auth-error" role="alert">{logoutError}</p>}
        </aside>
      </div>
    </div>
  );
}
