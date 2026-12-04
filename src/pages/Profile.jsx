import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, HeartHandshake, MapPin, Settings, LogOut, ClipboardList } from 'lucide-react';
import DigitalIdCard from '../components/DigitalIdCard.jsx';
import { StateSelect } from '../components/StateFields.jsx';
import { hasRole, normalizeRole, useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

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
  const { organizations, volunteerApplications, updateOrganization } = useCommunity();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getProfileFields(user));
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const isAdmin = hasRole(user, 'Admin');
  const displayRole = normalizeRole(user?.role) || '';
  const location = profile.location || [profile.district || profile.city, profile.state].filter(Boolean).join(', ');
  const normalizedEmail = user?.email?.toLowerCase();
  const organization = organizations.find(item => item.ownerEmail === normalizedEmail);
  const volunteerApplication = volunteerApplications.find(item => (
    item.email === normalizedEmail && item.status === 'approved'
  ));
  const isOrganization = displayRole === 'NGO' || displayRole === 'Organization';
  const isVolunteer = displayRole === 'Volunteer';

  function updateIdPhoto(photo) {
    if (isOrganization && organization) {
      updateOrganization(organization.id, { idPhoto: photo });
      return;
    }
    updateProfile({ idPhoto: photo });
  }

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
    <div className={`form-page profile-page${isAdmin ? ' admin-profile-page admin-aura-frame' : ''}`}>
      <div className="profile-header">
        <div className="profile-avatar">
          {user?.idPhoto
            ? <img src={user.idPhoto} alt="" />
            : user?.name?.charAt(0).toUpperCase() || ''}
        </div>
        <div>
          <h1>{user?.name || ''}</h1>
          <p>{displayRole}{location ? ` · ${location}` : ''}</p>
        </div>
        <button className="btn btn-outline" type="button" onClick={editing ? cancelEdit : () => setEditing(true)}>
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>
      {!isAdmin && <DigitalIdCard
        name={isOrganization ? organization?.name || user?.organizationName || user?.name : user?.name}
        role={isOrganization ? 'Organization / NGO' : isVolunteer ? 'Volunteer' : 'User'}
        email={isOrganization ? organization?.email || user?.email : user?.email}
        phone={isOrganization ? organization?.phone || user?.phone : volunteerApplication?.phone || user?.phone}
        identifier={isOrganization ? organization?.id || user?.organizationId : isVolunteer
          ? volunteerApplication?.volunteerId || user?.volunteerId || user?.email
          : user?.memberId || user?.email}
        identifierLabel={isOrganization ? 'Organization ID' : isVolunteer
          ? volunteerApplication?.volunteerId || user?.volunteerId ? 'Volunteer ID' : 'Account Email'
          : user?.memberId ? 'Member ID' : 'Account Email'}
        representative={isOrganization ? organization?.contactName || user?.name : ''}
        region={isOrganization
          ? [organization?.city, organization?.district, organization?.state].filter(Boolean).join(', ')
          : isVolunteer
            ? [volunteerApplication?.city, volunteerApplication?.district, volunteerApplication?.state]
              .filter(Boolean)
              .concat(Array.isArray(volunteerApplication?.serviceStates) ? volunteerApplication.serviceStates : [])
              .filter((value, index, list) => list.indexOf(value) === index)
              .join(', ')
            : location}
        readiness={isOrganization
          ? organization?.reliefReadiness
          : isVolunteer ? volunteerApplication?.availability : ''}
        photo={isOrganization ? organization?.idPhoto || user?.idPhoto : user?.idPhoto}
        onPhotoChange={updateIdPhoto}
      />}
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
          {displayRole === 'Volunteer' && <Link to="/profile#digital-id-card"><MapPin />Digital ID Card</Link>}
          <button type="button" onClick={handleLogout}><LogOut />Logout</button>
          {logoutError && <p className="auth-error" role="alert">{logoutError}</p>}
        </aside>
      </div>
    </div>
  );
}
