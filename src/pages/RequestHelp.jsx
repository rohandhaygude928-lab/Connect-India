import { useState } from 'react';
import { Camera, MapPin, Utensils, Cross, Truck, House, HandHelping, Package } from 'lucide-react';

export default function RequestHelp() {
  const [submitted, setSubmitted] = useState('');
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');
  const categories = [
    [Utensils, 'Food & Water'],
    [Cross, 'Medical Help'],
    [HandHelping, 'Rescue Support'],
    [House, 'Shelter'],
    [Truck, 'Transport'],
    [Package, 'Other'],
  ];
  function submit(e) {
    e.preventDefault();
    const id = `CI-${Date.now().toString().slice(-6)}`;
    setSubmitted(id);
  }
  return (
    <div className="form-page">
      <div className="page-hero compact request-mobile-hero"><div><span>Emergency Assistance</span><h1>Request Help</h1><p>Provide accurate information. The CONNECT INDIA coordination team will verify and assign assistance.</p></div></div>
      <div className="form-layout">
        <form className="form-card" onSubmit={submit}>
          {submitted && <div className="success-banner">Request submitted successfully. Your Request ID is <strong>{submitted}</strong>.</div>}
          <div className="request-stepper"><div className={step >= 1 ? 'active' : ''}><b>1</b><span>Select Type</span></div><i /><div className={step >= 2 ? 'active' : ''}><b>2</b><span>Location</span></div><i /><div className={step >= 3 ? 'active' : ''}><b>3</b><span>Details</span></div></div>
          {step === 1 && <><h2>Select assistance needed</h2><div className="category-grid request-category-grid">{categories.map(([Icon, name]) => <button type="button" className={`category-option ${category === name ? 'selected' : ''}`} onClick={() => setCategory(name)} key={name}><Icon size={21} /><span>{name}</span></button>)}</div><button type="button" className="btn btn-primary form-submit" disabled={!category} onClick={() => setStep(2)}>Next</button></>}
          {step === 2 && <><h2>Personal & Location Details</h2><div className="form-grid">
            <label>Full Name<input required placeholder="Enter your full name" /></label>
            <label>Mobile Number<input required type="tel" pattern="[0-9]{10}" placeholder="10-digit mobile number" /></label>
            <label>State<select required><option value="">Select state</option><option>Bihar</option><option>Jharkhand</option><option>West Bengal</option></select></label>
            <label>District<input required placeholder="District" /></label>
            <label>Village / Area<input required placeholder="Village or area" /></label>
            <label>Location<button type="button" className="location-button"><MapPin size={16} /> Use current location</button></label>
            <label className="full">Complete Address<textarea required rows="3" placeholder="House, landmark and nearby location" /></label>
          </div><div className="request-step-actions"><button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button><button type="button" className="btn btn-primary" onClick={() => setStep(3)}>Next</button></div></>}
          {step === 3 && <><h2>Emergency Details</h2><div className="category-grid">{['Flood','Fire','Accident','Medical','Food & Water','Shelter','Rescue','Other'].map(c => <label className="category-option" key={c}><input type="radio" name="emergency" value={c} required /><span>{c}</span></label>)}</div><div className="form-grid">
            <label>Number of affected people<input required type="number" min="1" defaultValue="1" /></label>
            <label>Urgency<select required><option>Immediate</option><option>Within 24 hours</option><option>Ongoing need</option></select></label>
            <label className="full">Problem description<textarea required rows="5" placeholder="Describe the situation, immediate risks and help needed" /></label>
            <label className="full upload-box"><Camera size={24} /><strong>Upload photos</strong><span>Add clear images to help verify the emergency</span><input type="file" accept="image/*" multiple /></label>
          </div><div className="request-step-actions"><button type="button" className="btn btn-outline" onClick={() => setStep(2)}>Back</button><button className="btn btn-primary" type="submit">Submit Emergency Request</button></div></>}
        </form>
        <aside className="help-aside"><h3>Before you submit</h3><p>For immediate danger, call local emergency services.</p><b>Emergency Numbers</b><div><span>Police</span><strong>112</strong></div><div><span>Ambulance</span><strong>108</strong></div><div><span>Fire</span><strong>101</strong></div></aside>
      </div>
    </div>
  );
}
