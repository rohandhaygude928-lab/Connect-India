import { useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import LiveLocationControl from '../components/LiveLocationControl.jsx';
import { StateMultiSelect, StateSelect } from '../components/StateFields.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

export default function Register() {
  const [error, setError] = useState('');
  const [accountType, setAccountType] = useState('User');
  const [locationFields, setLocationFields] = useState({ city: '', district: '', state: '', latitude: '', longitude: '' });
  const [serviceStates, setServiceStates] = useState([]);
  const { registerAccount } = useAuth();
  const { registerOrganization } = useCommunity();

  function updateLocationField(event) {
    setLocationFields(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function applyLiveLocation(location) {
    if (!location) return;
    setLocationFields(current => ({
      ...current,
      city: location.city || current.city,
      district: location.district || current.district,
      state: location.state || current.state,
      latitude: String(location.latitude ?? current.latitude),
      longitude: String(location.longitude ?? current.longitude),
    }));
    if (location.state) setServiceStates(current => current.length ? current : [location.state]);
  }

  async function submit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const role = accountType;
    const name = String(formData.get('name')).trim();
    const phone = String(formData.get('phone')).trim();
    const email = String(formData.get('email')).trim();
    const password = String(formData.get('password'));
    const city = String(formData.get('city') || '').trim();
    const district = String(formData.get('district') || '').trim();
    const state = String(formData.get('state') || '').trim();
    setError('');
    try {
      await registerAccount({
        name,
        email,
        phone,
        password,
        role,
        city,
        district,
        state,
      });
      if (role === 'NGO') {
        registerOrganization({
          name: String(formData.get('organizationName')).trim(),
          contactName: name,
          email,
          ownerEmail: email,
          phone,
          city,
          district,
          state,
          services: String(formData.get('services') || ''),
          focusAreas: String(formData.get('focusAreas') || ''),
          serviceStates: formData.getAll('serviceStates').map(value => String(value).trim()).filter(Boolean).join(', ') || state,
          reliefReadiness: String(formData.get('reliefReadiness') || 'Available'),
          latitude: String(formData.get('latitude') || ''),
          longitude: String(formData.get('longitude') || ''),
        });
      }
    } catch (registrationError) {
      setError(registrationError instanceof Error ? registrationError.message : 'Unable to create account.');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><Brand inverse /><p>UNITED FOR A SAFER TOMORROW.</p></div>
      <form className="auth-card" onSubmit={submit}>
        <h1>Create account</h1>
        <p>Join the CONNECT INDIA community</p>
        <label>Account Type<select name="role" value={accountType} onChange={event => setAccountType(event.target.value)}><option value="User">User / Donor</option><option value="NGO">NGO / Organization</option></select></label>
        <label>Full Name<input name="name" required placeholder="Your name" /></label>
        <label>Mobile Number<input name="phone" required type="tel" pattern="[0-9]{10}" placeholder="10-digit number" /></label>
        <label>Email Address<input name="email" required type="email" placeholder="name@example.com" /></label>
        <label>City<input name="city" required={accountType === 'NGO'} value={locationFields.city} onChange={updateLocationField} placeholder="City" /></label>
        <label>District<input name="district" required={accountType === 'NGO'} value={locationFields.district} onChange={updateLocationField} placeholder="District" /></label>
        <label>State<StateSelect name="state" required={accountType === 'NGO'} value={locationFields.state} onChange={updateLocationField} /></label>
        <LiveLocationControl className="full" onLocation={applyLiveLocation} />
        {accountType === 'NGO' && <>
          <label>Organization Name<input name="organizationName" required placeholder="Enter organization name" /></label>
          <label>Relief readiness<select name="reliefReadiness"><option>Available</option><option>Limited capacity</option><option>Currently deployed</option></select></label>
          <label className="full">Focus areas<input name="focusAreas" placeholder="Medical aid, food, rescue..." /></label>
          <label className="full">States served<StateMultiSelect name="serviceStates" value={serviceStates} onChange={event => setServiceStates(Array.from(event.target.selectedOptions, option => option.value))} /></label>
          <small className="state-select-hint full">Select every state or union territory your organization serves.</small>
          <label className="full">Services offered<input name="services" placeholder="Services and resources offered" /></label>
          <label>Latitude<input name="latitude" type="number" step="any" min="-90" max="90" value={locationFields.latitude} onChange={updateLocationField} /></label>
          <label>Longitude<input name="longitude" type="number" step="any" min="-180" max="180" value={locationFields.longitude} onChange={updateLocationField} /></label>
        </>}
        <label>Password<input name="password" required type="password" minLength="8" placeholder="Minimum 8 characters" /></label>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <button className="btn btn-primary form-submit">Create Account</button>
        <div className="auth-switch">Already registered? <Link to="/login">Sign in</Link></div>
        <small className="demo-auth-note">This offline fallback saves registration details in this browser. Passwords are stored only as salted hashes. Volunteer access is requested after sign-in.</small>
      </form>
    </div>
  );
}
