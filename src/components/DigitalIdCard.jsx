import { Download, Printer, ShieldCheck } from 'lucide-react';

function escapeXml(value) {
  return String(value || '').replace(/[<>&'"]/g, character => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  }[character]));
}

export default function DigitalIdCard({ volunteer }) {
  const region = [volunteer.state, volunteer.district].filter(Boolean).join(', ') || 'Region not provided';

  function downloadCard() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="420" viewBox="0 0 720 420">
      <rect width="720" height="420" rx="28" fill="#071b35"/>
      <rect x="0" y="0" width="720" height="116" rx="28" fill="#0866d9"/>
      <text x="42" y="58" fill="#fff" font-family="Arial,sans-serif" font-size="30" font-weight="700">CONNECT INDIA</text>
      <text x="42" y="88" fill="#eaf3ff" font-family="Arial,sans-serif" font-size="15">VERIFIED VOLUNTEER</text>
      <circle cx="640" cy="58" r="26" fill="#16a36a"/>
      <text x="628" y="67" fill="#fff" font-family="Arial,sans-serif" font-size="25">✓</text>
      <text x="42" y="178" fill="#9bb6d7" font-family="Arial,sans-serif" font-size="15">VOLUNTEER ID</text>
      <text x="42" y="215" fill="#fff" font-family="Arial,sans-serif" font-size="27" font-weight="700">${escapeXml(volunteer.volunteerId)}</text>
      <text x="42" y="271" fill="#9bb6d7" font-family="Arial,sans-serif" font-size="15">NAME</text>
      <text x="42" y="302" fill="#fff" font-family="Arial,sans-serif" font-size="22">${escapeXml(volunteer.name)}</text>
      <text x="42" y="347" fill="#d4e5fb" font-family="Arial,sans-serif" font-size="16">${escapeXml(volunteer.email)} · ${escapeXml(volunteer.phone || 'Phone not provided')}</text>
      <text x="42" y="388" fill="#d4e5fb" font-family="Arial,sans-serif" font-size="16">${escapeXml(region)}</text>
    </svg>`;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${String(volunteer.volunteerId || 'connect-india-volunteer').replace(/[^a-z0-9-]/gi, '-')}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function printCard() {
    const cleanup = () => document.body.classList.remove('print-volunteer-id');
    document.body.classList.add('print-volunteer-id');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    cleanup();
  }

  return (
    <section className="digital-id-section">
      <div className="digital-id-card">
        <div className="digital-id-head"><div><strong>CONNECT INDIA</strong><span>UNITED FOR A SAFER TOMORROW.</span></div><ShieldCheck size={26} /></div>
        <div className="digital-id-label">VERIFIED VOLUNTEER</div>
        <div className="digital-id-number">{volunteer.volunteerId}</div>
        <h2>{volunteer.name}</h2>
        <p>{volunteer.email}</p>
        <p>{volunteer.phone || 'Phone not provided'} · {region}</p>
      </div>
      <div className="digital-id-actions">
        <button className="btn btn-outline" type="button" onClick={printCard}><Printer size={16} /> Print ID</button>
        <button className="btn btn-primary" type="button" onClick={downloadCard}><Download size={16} /> Download ID</button>
      </div>
    </section>
  );
}
