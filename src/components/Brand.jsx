import logo from '../assets/connect-india-logo.png';

export default function Brand({ compact = false, inverse = false }) {
  return (
    <div className={`brand ${inverse ? 'brand-inverse' : ''}`}>
      <img className="brand-logo" src={logo} alt="CONNECT INDIA logo" />
      <div>
        <div className="brand-name">CONNECT <span>INDIA</span></div>
        {!compact && <div className="brand-tagline">UNITED FOR A SAFER TOMORROW.</div>}
      </div>
    </div>
  );
}
