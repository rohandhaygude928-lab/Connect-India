import { useState } from 'react';
import { HeartHandshake, Shirt, Utensils, Stethoscope, Home, WalletCards } from 'lucide-react';

export default function Donate() {
  const [amount,setAmount] = useState('1000');
  const types = [[Utensils,'Food'],[Shirt,'Clothes'],[Stethoscope,'Medicines'],[Home,'Shelter'],[WalletCards,'Emergency Fund']];
  return (
    <div className="form-page">
      <div className="page-hero compact donate-hero"><div><span>Every contribution matters</span><h1>Support Faster Relief</h1><p>Choose a campaign or donate resources for verified emergency responses.</p></div></div>
      <div className="donate-layout">
        <section className="form-card donation-form"><h2>Make a donation</h2><p className="muted">Test mode — no real payment is processed.</p>
          <div className="category-grid donation-types">{types.map(([I,t]) => <label className="category-option" key={t}><input type="radio" name="donation" defaultChecked={t==='Emergency Fund'} /><I size={20}/><span>{t}</span></label>)}</div>
          <label className="amount-label">Donation amount<div className="amount-options">{['500','1000','2500','5000'].map(v => <button type="button" className={amount===v?'active':''} onClick={()=>setAmount(v)} key={v}>₹{v}</button>)}</div><input type="number" value={amount} onChange={e=>setAmount(e.target.value)} /></label>
          <button className="btn btn-primary form-submit"><HeartHandshake size={18}/> Continue to Test Checkout</button>
        </section>
        <aside className="campaign-card"><span>Active campaign</span><h2>Bihar Flood Relief Fund</h2><p>Supporting drinking water, food kits and temporary shelter.</p><div className="campaign-progress"><i /></div><div className="campaign-amount"><strong>₹6,48,000</strong><span>of ₹10,00,000</span></div><div className="campaign-stat"><b>286</b><span>Contributors</span></div></aside>
      </div>
    </div>
  );
}
