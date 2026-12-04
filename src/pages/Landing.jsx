import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import heroImg from '../assets/hero-emergency.jpg';
import Brand from '../components/Brand.jsx';
import { ArrowRight, Building2, Package, ShieldCheck, Siren, Users } from 'lucide-react';

const INTRO_DURATION_MS = 2200;
const INTRO_EXIT_MS = 280;

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ReliefIntro({ phase, onSkip }) {
  return (
    <section
      className={`relief-intro${phase === 'exiting' ? ' is-exiting' : ''}`}
      aria-label="CONNECT INDIA mission introduction"
    >
      <div className="relief-intro-glow" aria-hidden="true" />
      <div className="relief-intro-topline">
        <span>CONNECTED RELIEF NETWORK</span>
        <span>INDIA / ONE RESPONSE</span>
      </div>
      <button className="relief-intro-skip" type="button" onClick={onSkip}>
        Skip Intro <ArrowRight size={14} />
      </button>
      <div className="relief-intro-content">
        <div className="relief-intro-brand"><Brand inverse /></div>
        <div className="relief-intro-network" aria-hidden="true">
          <div className="relief-network-rail">
            <span className="relief-network-line" />
            <span className="relief-network-node source"><i /></span>
            <span className="relief-network-node route"><i /></span>
            <span className="relief-network-node ground"><i /></span>
          </div>
          <div className="relief-network-labels">
            <span>NEED / AID</span>
            <span>STATE-TO-STATE ROUTING</span>
            <span>VERIFIED GROUND TEAM</span>
          </div>
        </div>
        <p className="relief-intro-message">
          Unified NGOs &amp; organizations.
          <br />
          <strong>Faster cross-state relief.</strong>
        </p>
        <div className="relief-intro-proof"><ShieldCheck size={15} /> CONNECTING AID TO VERIFIED LOCAL PARTNERS</div>
        <div className="relief-intro-progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}

export default function Landing() {
  const [introPhase, setIntroPhase] = useState(() => (prefersReducedMotion() ? 'ready' : 'playing'));
  const services = [
    [Siren, 'Emergency Response', 'Get immediate assistance during disasters', 'red'],
    [Building2, 'Find Nearby Help', 'Locate government, NGOs, hospitals and rescue teams', 'blue'],
    [Users, 'Volunteer Support', 'Join and contribute in relief operations', 'green'],
    [Package, 'Resource Sharing', 'Food, medicines, shelter and more', 'yellow'],
  ];

  useEffect(() => {
    if (introPhase !== 'playing') return undefined;
    const timer = window.setTimeout(() => setIntroPhase('exiting'), INTRO_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  useEffect(() => {
    if (introPhase !== 'exiting') return undefined;
    const timer = window.setTimeout(() => setIntroPhase('ready'), INTRO_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  const entryRevealed = introPhase !== 'playing';
  const entryReady = introPhase === 'ready';

  return (
    <main className="reference-landing">
      {introPhase !== 'ready' && <ReliefIntro phase={introPhase} onSkip={() => setIntroPhase('ready')} />}
      <div className={`desktop-landing landing-intro-entry${entryRevealed ? ' is-revealed' : ''}`} aria-hidden={!entryReady} inert={!entryReady}>
        <nav className="reference-navbar">
          <Link to="/" className="brand-link"><Brand /></Link>
          <div className="reference-navlinks"><Link to="/">Home</Link></div>
          <div className="reference-navactions"><Link to="/login" className="btn btn-outline">Login</Link><Link to="/register" className="btn btn-primary">Sign Up</Link></div>
        </nav>
        <section className="reference-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(5,24,53,.96) 0%, rgba(5,24,53,.72) 48%, rgba(5,24,53,.18)), url(${heroImg})` }}>
          <div className="reference-hero-copy">
            <h1>Connect <em>India</em></h1>
            <p className="reference-subtitle">People | Organizations | Resources | Faster Relief</p>
            <p className="reference-description">A unified platform to connect government bodies, NGOs, hospitals and volunteers during natural disasters. Together for a safer and stronger India.</p>
            <div className="reference-hero-actions"><Link to="/login" className="btn btn-primary">Request Help <ArrowRight size={17} /></Link><Link to="/login" className="btn reference-secondary">Join as Volunteer</Link></div>
          </div>
          <div className="india-strong"><strong>INDIA</strong><span>STRONGER<br />TOGETHER</span></div>
        </section>
        <section className="reference-actions">
          {services.map(([Icon, title, text, color]) => <article className="reference-action-card" key={title}><div className={`reference-action-icon ${color}`}><Icon size={24} /></div><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </section>
      </div>
      <div className={`mobile-welcome landing-intro-entry${entryRevealed ? ' is-revealed' : ''}`} aria-hidden={!entryReady} inert={!entryReady}>
        <img src={heroImg} alt="" />
        <div className="mobile-welcome-overlay" />
        <div className="mobile-welcome-brand"><Brand /><span>UNITED FOR A SAFER TOMORROW.</span></div>
        <div className="mobile-welcome-actions"><Link to="/register" className="btn btn-primary">Sign Up</Link><Link to="/login" className="btn">Login</Link></div>
      </div>
    </main>
  );
}
