import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Volunteer() {
  const [done,setDone]=useState(false);
  return (
    <div className="form-page">
      <div className="page-hero compact volunteer-hero"><div><span>Join the response network</span><h1>Become a Volunteer</h1><p>Contribute your time and skills to communities during emergencies.</p></div></div>
      <form className="form-card single-form" onSubmit={e=>{e.preventDefault();setDone(true)}}>{done&&<div className="success-banner"><CheckCircle2 size={18}/> Volunteer registration saved in demo mode.</div>}<h2>Volunteer Registration</h2><div className="form-grid">
        <label>Full Name<input required placeholder="Your name"/></label><label>Phone Number<input required type="tel" placeholder="Mobile number"/></label><label>Email Address<input required type="email" placeholder="name@example.com"/></label><label>State<select required><option>Bihar</option><option>Jharkhand</option><option>West Bengal</option></select></label><label>District<input required placeholder="District"/></label><label>Availability<select required><option>Weekends</option><option>On-call</option><option>Full-time</option></select></label><label>Skills<select required><option>First Aid</option><option>Logistics</option><option>Food Distribution</option><option>Communication</option></select></label><label className="full">Experience<textarea rows="4" placeholder="Tell us about relevant experience"/></label>
      </div><button className="btn btn-primary form-submit">Submit Volunteer Application</button></form>
    </div>
  );
}
