import { useState } from 'react';
import { Check, Copy, QrCode, Smartphone } from 'lucide-react';
import { hasRole, useAuth } from '../context/auth.js';

const UPI_ID = '7483784428-2@ybl';
const UPI_PAY_LINK = `upi://pay?pa=${UPI_ID}&pn=AMBRESH%20Dk`;

export default function UPIPaymentCard() {
  const { user } = useAuth();
  const [qrAvailable, setQrAvailable] = useState(true);
  const [copyState, setCopyState] = useState('idle');
  const canPayWithUpi = hasRole(user, 'User')
    || hasRole(user, 'Volunteer')
    || hasRole(user, 'NGO');

  async function copyUpiId() {
    setCopyState('idle');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(UPI_ID);
      } else {
        const field = document.createElement('textarea');
        field.value = UPI_ID;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.left = '-10000px';
        field.style.opacity = '0';
        document.body.appendChild(field);
        try {
          field.select();
          if (!document.execCommand('copy')) throw new Error('Clipboard copy was rejected.');
        } finally {
          field.remove();
        }
      }
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  }

  if (!canPayWithUpi || hasRole(user, 'Admin')) return null;

  return (
    <section className="upi-payment-card" aria-labelledby="upi-payment-title">
      <div className="upi-payment-heading">
        <span className="eyebrow">Direct UPI payment</span>
        <h2 id="upi-payment-title">Pay via UPI</h2>
        <p>Scan the QR code or pay using a UPI app.</p>
      </div>
      <div className="upi-qr-frame">
        {qrAvailable
          ? <img src="/upi-qr-ambresh.png" alt="UPI payment QR code for AMBRESH Dk" onError={() => setQrAvailable(false)} />
          : <div className="upi-qr-fallback" role="status">
            <QrCode size={42} aria-hidden="true" />
            <span>QR unavailable. Use the UPI ID below.</span>
          </div>}
      </div>
      <div className="upi-recipient">
        <span>Recipient</span>
        <strong>AMBRESH Dk</strong>
      </div>
      <div className="upi-id-row">
        <div>
          <span>UPI ID</span>
          <code>{UPI_ID}</code>
        </div>
        <button className="btn btn-outline upi-copy-button" type="button" onClick={copyUpiId}>
          {copyState === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copyState === 'copied' ? 'Copied!' : 'Copy UPI ID'}
        </button>
      </div>
      <a className="btn btn-primary upi-pay-button" href={UPI_PAY_LINK}>
        <Smartphone size={17} aria-hidden="true" />
        Pay with UPI app
      </a>
      <p className={`upi-payment-feedback${copyState === 'error' ? ' is-error' : ''}`} role={copyState === 'error' ? 'alert' : 'status'} aria-live="polite">
        {copyState === 'copied'
          ? 'Copied!'
          : copyState === 'error'
            ? 'Could not copy. Please select the UPI ID and copy it manually.'
            : 'Direct payments go to this recipient. Contribution offers above still require admin review.'}
      </p>
    </section>
  );
}
