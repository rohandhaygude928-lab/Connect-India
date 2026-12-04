import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import LiveLocationControl from '../components/LiveLocationControl.jsx';
import { StateMultiSelect, StateSelect } from '../components/StateFields.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

export default function Volunteer() {
  const { user } = useAuth();
  const { applyForVolunteer, volunteerApplications } = useCommunity();
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [locationFields, setLocationFields] = useState({
    state: user?.state || '',
    district: user?.district || '',
    city: user?.city || '',
    latitude: '',
    longitude: '',
  });
  const [serviceStates, setServiceStates] = useState(user?.state ? [user.state] : []);
  const application = volunteerApplications.find(item => item.email === user?.email?.toLowerCase());

  function applyLiveLocation(location) {
    if (!location) return;
    setLocationFields(current => ({
      ...current,
      state: location.state || current.state,
      district: location.district || current.district,
      city: location.city || current.city,
      latitude: String(location.latitude ?? current.latitude),
      longitude: String(location.longitude ?? current.longitude),
    }));
    if (location.state) setServiceStates(current => current.length ? current : [location.state]);
  }

  function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      applyForVolunteer({
        phone: String(formData.get('phone')).trim(),
        city: String(formData.get('city')).trim(),
        district: String(formData.get('district')).trim(),
        state: String(formData.get('state')).trim(),
        serviceStates: formData.getAll('serviceStates').map(value => String(value).trim()).filter(Boolean).join(', ') || String(formData.get('state')).trim(),
        availability: String(formData.get('availability')).trim(),
        skills: String(formData.get('skills')).trim(),
        experience: String(formData.get('experience')).trim(),
        latitude: String(formData.get('latitude') || '').trim(),
        longitude: String(formData.get('longitude') || '').trim(),
      });
      setError('');
      setDone(true);
    } catch (applicationError) {
      setError(applicationError instanceof Error ? applicationError.message : 'Unable to save volunteer application.');
    }
  }

  return (
    <div className="form-page">
      <div className="page-hero compact volunteer-hero"><div><span>Join the response network</span><h1>Apply as a Volunteer</h1><p>Volunteer access is granted after an administrator reviews your application.</p></div></div>
      {application && application.status !== 'rejected' ? (
        <section className="form-card single-form">
          <div className={`success-banner status-${application.status}`}><CheckCircle2 size={18} /> Your application is {application.status}. {application.status === 'approved' ? 'Your verified volunteer dashboard is now available.' : 'You will gain access to assigned tasks after approval.'}</div>
        </section>
      ) : (
        <form className="form-card single-form" onSubmit={submit}>
          {done && <div className="success-banner"><CheckCircle2 size={18} /> Application submitted for admin review.</div>}
          <h2>Volunteer Application</h2>
          <div className="form-grid">
            <label>Full Name<input value={user?.name || ''} readOnly /></label>
            <label>Email Address<input value={user?.email || ''} readOnly /></label>
            <label>Phone Number<input name="phone" required type="tel" pattern="[0-9]{10}" defaultValue={user?.phone || ''} placeholder="Mobile number" /></label>
            <label>State<StateSelect name="state" required value={locationFields.state} onChange={event => setLocationFields(current => ({ ...current, state: event.target.value }))} /></label>
            <label>District<input name="district" required value={locationFields.district} onChange={event => setLocationFields(current => ({ ...current, district: event.target.value }))} placeholder="District" /></label>
            <label>City<input name="city" value={locationFields.city} onChange={event => setLocationFields(current => ({ ...current, city: event.target.value }))} placeholder="City" /></label>
            <LiveLocationControl className="full" onLocation={applyLiveLocation} />
            <label className="full">States where you can serve<StateMultiSelect name="serviceStates" value={serviceStates} onChange={event => setServiceStates(Array.from(event.target.selectedOptions, option => option.value))} /></label>
            <small className="state-select-hint full">Select every state or union territory where you can serve.</small>
            <label>Availability<select name="availability" defaultValue="" required><option value="" disabled>Select availability</option><option>On call</option><option>Weekends</option><option>Full time</option></select></label>
            <label className="full">Skills<input name="skills" required placeholder="Medical, logistics, transport, translation..." /></label>
            <label className="full">Experience<textarea name="experience" rows="4" placeholder="Relevant experience and training" /></label>
            <label>Latitude (optional)<input name="latitude" type="number" step="any" min="-90" max="90" value={locationFields.latitude} onChange={event => setLocationFields(current => ({ ...current, latitude: event.target.value }))} /></label>
            <label>Longitude (optional)<input name="longitude" type="number" step="any" min="-180" max="180" value={locationFields.longitude} onChange={event => setLocationFields(current => ({ ...current, longitude: event.target.value }))} /></label>
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="btn btn-primary form-submit">Submit Volunteer Application</button>
        </form>
      )}
    </div>
  );
}
