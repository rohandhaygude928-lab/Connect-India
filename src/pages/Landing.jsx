import { useState } from 'react';
import { Link } from 'react-router-dom';
import heroImg from '../assets/hero-emergency.jpg';
import Brand from '../components/Brand.jsx';

const embers = Array.from({ length: 24 }, (_, index) => ({
  left: `${(index * 37 + 8) % 100}%`,
  delay: `${(index % 8) * -1.7}s`,
  duration: `${13 + (index % 6) * 2}s`,
  size: `${2 + (index % 3)}px`,
}));

export default function Landing() {
  const [revealed, setRevealed] = useState(false);

  function moveSpotlight(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
  }

  return (
    <main
      className="landing-screen relative h-screen w-screen overflow-hidden bg-[#071B35]"
      onClick={() => setRevealed(true)}
      onPointerMove={moveSpotlight}
    >
      <img
        src={heroImg}
        alt=""
        className="landing-photo absolute inset-0 h-full w-full object-cover"
        aria-hidden="true"
      />
      <div
        className="landing-gradient absolute inset-0 bg-gradient-to-t from-[#071B35]/90 via-[#071B35]/40 to-transparent"
        aria-hidden="true"
      />
      <div className="landing-blue-wash absolute inset-0" aria-hidden="true" />
      <div className="landing-aura-orb aura-blue" aria-hidden="true" />
      <div className="landing-aura-orb aura-amber" aria-hidden="true" />
      <div className="landing-aura-orb aura-green" aria-hidden="true" />
      <div className="landing-aura-orb aura-red" aria-hidden="true" />
      <div className="landing-cursor-spotlight" aria-hidden="true" />
      <div className="landing-particles" aria-hidden="true">
        {embers.map((ember, index) => (
          <span
            key={index}
            className={`landing-particle particle-tone-${index % 3}`}
            style={{
              '--particle-left': ember.left,
              '--particle-delay': ember.delay,
              '--particle-duration': ember.duration,
              '--particle-size': ember.size,
            }}
          />
        ))}
      </div>

      <header className="landing-header">
        <div className="landing-brand-frame">
          <Brand inverse />
          <span className="landing-tagline">UNITED FOR A SAFER TOMORROW</span>
        </div>
      </header>

      <section className="landing-photo-content" aria-label="Welcome to CONNECT INDIA">
        <div className="landing-photo-copy">
          <span className="landing-eyebrow">PEOPLE · ORGANIZATIONS · RESOURCES</span>
          <h1>CONNECT <em>INDIA</em></h1>
          <p>UNITED FOR A SAFER TOMORROW</p>
          {!revealed && (
            <button type="button" className="explore-prompt" onClick={() => setRevealed(true)}>
              <span className="prompt-dot" />
              Click anywhere to connect
            </button>
          )}
          {revealed && (
            <div className="landing-actions-shell">
              <div className="landing-actions" role="group" aria-label="Sign in or create an account">
                <Link to="/login" className="btn landing-login"><span>Login</span></Link>
                <Link to="/register" className="btn landing-register"><span>Sign Up</span></Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
