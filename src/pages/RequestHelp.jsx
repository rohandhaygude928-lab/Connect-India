import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Utensils, Cross, Truck, House, HandHelping, Package } from 'lucide-react';
import LiveLocationControl from '../components/LiveLocationControl.jsx';
import { StateSelect } from '../components/StateFields.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

const categories = [
  [Utensils, 'Food & Water'],
  [Cross, 'Medical Help'],
  [HandHelping, 'Rescue Support'],
  [House, 'Shelter'],
  [Truck, 'Transport'],
  [Package, 'Other'],
];

export default function RequestHelp() {
  const { user } = useAuth();
  const { createRequest, getRoutedOrganizations } = useCommunity();
  const [submitted, setSubmitted] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');
  const [details, setDetails] = useState({
    phone: user?.phone || '',
    sourceState: user?.state || '',
    targetState: '',
    targetDistrict: '',
    targetCity: '',
    address: '',
    latitude: '',
    longitude: '',
    affectedPeople: '1',
    urgency: 'Immediate',
    description: '',
  });

  function updateField(event) {
    setDetails(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function applyLiveLocation(location) {
    if (!location) return;
    setDetails(current => ({
      ...current,
      targetState: location.state || current.targetState,
      targetDistrict: location.district || current.targetDistrict,
      targetCity: location.city || current.targetCity,
      address: location.displayName || current.address,
      latitude: String(location.latitude),
      longitude: String(location.longitude),
    }));
  }

  function continueToDetails() {
    if (!/^[0-9]{10}$/.test(details.phone)) {
      setError('Enter a valid 10-digit contact number.');
      return;
    }
    if (!details.targetState.trim() || !details.targetDistrict.trim() || !details.address.trim()) {
      setError('Enter the affected state, district, and address before continuing.');
      return;
    }
    setError('');
    setStep(3);
  }

  function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const request = createRequest({
        type: 'help',
        title: category,
        category,
        ...details,
        priority: details.urgency === 'Immediate' ? 'High' : details.urgency === 'Within 24 hours' ? 'Medium' : 'Low',
        affectedPeople: Number(details.affectedPeople),
      });
      setSubmitted(request.id);
      setStep(1);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit your request.');
    }
  }

  const matchingOrganizations = details.targetState
    ? getRoutedOrganizations({
      targetState: details.targetState,
      targetDistrict: details.targetDistrict,
      latitude: details.latitude,
      longitude: details.longitude,
    }).slice(0, 3)
    : [];

  return (
    <div className="form-page">
      <div className="page-hero compact request-mobile-hero"><div><span>Emergency assistance</span><h1>Request Help</h1><p>Your request is first reviewed by an administrator. Responders receive actionable details only after approval.</p></div></div>
      <div className="form-layout">
        <form className="form-card" onSubmit={submit}>
          {submitted && <div className="success-banner">Request submitted for admin review. Request ID: <strong>{submitted}</strong>. <Link to="/track">Track status</Link></div>}
          <div className="request-stepper"><div className={step >= 1 ? 'active' : ''}><b>1</b><span>Select Type</span></div><i /><div className={step >= 2 ? 'active' : ''}><b>2</b><span>Location</span></div><i /><div className={step >= 3 ? 'active' : ''}><b>3</b><span>Details</span></div></div>
          {step === 1 && <>
            <h2>Select assistance needed</h2>
            <div className="category-grid request-category-grid">{categories.map(([Icon, name]) => <button type="button" className={`category-option ${category === name ? 'selected' : ''}`} onClick={() => setCategory(name)} key={name}><Icon size={21} /><span>{name}</span></button>)}</div>
            <button type="button" className="btn btn-primary form-submit" disabled={!category} onClick={() => setStep(2)}>Next</button>
          </>}
          {step === 2 && <>
            <h2>Location details</h2>
            <p className="muted">Aid can be routed across state borders. Enter where the help is needed, not only where you are based.</p>
            <div className="form-grid">
              <label>Contact Number<input name="phone" required type="tel" pattern="[0-9]{10}" value={details.phone} onChange={updateField} placeholder="10-digit number" /></label>
              <label>Requesting from state<StateSelect name="sourceState" value={details.sourceState} onChange={updateField} /></label>
              <label>State where help is needed<StateSelect name="targetState" required value={details.targetState} onChange={updateField} /></label>
              <label>District<input name="targetDistrict" required value={details.targetDistrict} onChange={updateField} placeholder="Affected district" /></label>
              <label>City / Village<input name="targetCity" value={details.targetCity} onChange={updateField} placeholder="City, village or area" /></label>
              <LiveLocationControl className="full" onLocation={applyLiveLocation} />
              <label>Latitude (optional)<input name="latitude" type="number" step="any" min="-90" max="90" value={details.latitude} onChange={updateField} /></label>
              <label>Longitude (optional)<input name="longitude" type="number" step="any" min="-180" max="180" value={details.longitude} onChange={updateField} /></label>
              <label className="full">Complete address<textarea name="address" required rows="3" value={details.address} onChange={updateField} placeholder="Street, landmark and safe contact details" /></label>
            </div>
            {matchingOrganizations.length > 0 && <div className="nearby-match-list" role="status">
              <strong>Verified organizations serving this region</strong>
              {matchingOrganizations.map(organization => <span key={organization.id}><Building2 size={14} /> {organization.name} · {[organization.city, organization.state].filter(Boolean).join(', ')}</span>)}
            </div>}
            {error && <div className="auth-error" role="alert">{error}</div>}
            <div className="request-step-actions"><button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button><button type="button" className="btn btn-primary" onClick={continueToDetails}>Next</button></div>
          </>}
          {step === 3 && <>
            <h2>Emergency details</h2>
            <div className="form-grid">
              <label>Number of people affected<input name="affectedPeople" required type="number" min="1" value={details.affectedPeople} onChange={updateField} /></label>
              <label>Urgency<select name="urgency" value={details.urgency} onChange={updateField}><option>Immediate</option><option>Within 24 hours</option><option>Ongoing need</option></select></label>
              <label className="full">Describe the situation<textarea name="description" required rows="5" value={details.description} onChange={updateField} placeholder="Explain immediate risks and help needed" /></label>
            </div>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <div className="request-step-actions"><button type="button" className="btn btn-outline" onClick={() => setStep(2)}>Back</button><button className="btn btn-primary" type="submit">Submit for Review</button></div>
          </>}
        </form>
        <aside className="help-aside"><h3>Before you submit</h3><p>For immediate danger, contact local emergency services directly.</p><b>Emergency Numbers</b><div><span>Police</span><strong>112</strong></div><div><span>Ambulance</span><strong>108</strong></div><div><span>Fire</span><strong>101</strong></div></aside>
      </div>
    </div>
  );
}
