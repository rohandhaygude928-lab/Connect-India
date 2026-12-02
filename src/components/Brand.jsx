import logo from '../assets/connect-india-logo.png';

export default function Brand({ compact = false, inverse = false }) {
  return (
    <div className={`brand ${inverse ? 'brand-inverse' : ''}`}>
      <img className="brand-logo" src={logo} alt="CONNECT INDIA logo" />
      <div>
        <div className="brand-name">Connect <span>India</span></div>
        {!compact && <div className="brand-tagline">United for a safer tomorrow.</div>}
      </div>
    </div>
  );
}
