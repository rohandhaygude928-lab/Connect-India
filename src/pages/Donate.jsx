import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';
import { StateSelect } from '../components/StateFields.jsx';
import UPIPaymentCard from '../components/UPIPaymentCard.jsx';
import { useAuth } from '../context/auth.js';
import { useCommunity } from '../context/community.js';

export default function Donate() {
  const { user } = useAuth();
  const { createRequest } = useCommunity();
  const [submitted, setSubmitted] = useState('');
  const [error, setError] = useState('');
  const [kind, setKind] = useState('fund');

  function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError('');
    try {
      const request = createRequest({
        type: kind,
        title: kind === 'fund' ? 'Fund contribution offer' : 'Resource contribution offer',
        category: String(formData.get('resource') || (kind === 'fund' ? 'Emergency fund' : 'Relief supplies')),
        sourceState: user?.state || '',
        targetState: String(formData.get('targetState') || '').trim(),
        targetDistrict: String(formData.get('targetDistrict') || '').trim(),
        amount: kind === 'fund' ? Number(formData.get('amount')) : null,
        description: String(formData.get('description') || '').trim(),
      });
      setSubmitted(request.id);
      event.currentTarget.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit your offer.');
    }
  }

  return (
    <div className="form-page">
      <div className="page-hero compact donate-hero"><div><span>Support verified relief efforts</span><h1>Offer Funds or Resources</h1><p>Choose an affected region. Admin reviews each offer and routes approved aid to organizations serving that area.</p></div></div>
      <div className="donate-layout donate-payment-layout">
        <form className="form-card donation-form" onSubmit={submit}>
          <h2>Submit a contribution offer</h2>
          <p className="muted">This form records a contribution offer for admin review; it does not process the separate UPI payment shown beside it.</p>
          {submitted && <div className="success-banner">Your offer is awaiting admin review. Reference: <strong>{submitted}</strong>. <Link to="/track">View status</Link></div>}
          <div className="category-grid donation-types">
            <label className="category-option"><input type="radio" name="kind" checked={kind === 'fund'} onChange={() => setKind('fund')} />Funds</label>
            <label className="category-option"><input type="radio" name="kind" checked={kind === 'resource'} onChange={() => setKind('resource')} />Resources</label>
          </div>
          <div className="form-grid">
            {kind === 'fund'
              ? <label>Amount offered (INR)<input name="amount" type="number" min="1" step="1" required placeholder="Amount" /></label>
              : <label>Resource type<input name="resource" required placeholder="Food, medicine, blankets..." /></label>}
            <label>Target state<StateSelect name="targetState" required /></label>
            <label>Target district / city<input name="targetDistrict" required placeholder="Affected district or city" /></label>
            {kind === 'resource' && <label>Resource quantity / unit<input name="amount" required placeholder="e.g. 50 food kits" /></label>}
            <label className="full">Offer details<textarea name="description" rows="4" required placeholder="Availability, delivery timing, restrictions, and contact arrangements" /></label>
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="btn btn-primary form-submit"><HeartHandshake size={18} /> Submit for Admin Review</button>
        </form>
        <div className="donate-payment-side">
          <UPIPaymentCard />
          <aside className="campaign-card"><span>Routing workflow</span><h2>Target the affected region</h2><p>Approved offers are matched to verified organizations whose service areas include the selected state. Personal contact and dispatch details remain pending until admin review.</p><div className="campaign-stat"><b>Admin review</b><span>before routing or dispatch</span></div></aside>
        </div>
      </div>
    </div>
  );
}
