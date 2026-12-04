import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="tab"], input[type="button"], input[type="submit"], summary';

export default function InteractionEffects() {
  const [pulse, setPulse] = useState(null);
  const nextId = useRef(0);

  useEffect(() => {
    function showAura(event) {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      if (!(event.target instanceof Element) || !event.target.closest(INTERACTIVE_SELECTOR)) return;
      nextId.current += 1;
      setPulse({ id: nextId.current, x: event.clientX, y: event.clientY });
    }

    window.addEventListener('pointerdown', showAura, { passive: true });
    return () => window.removeEventListener('pointerdown', showAura);
  }, []);

  if (!pulse) return null;

  return (
    <span
      key={pulse.id}
      className="interaction-aura"
      style={{ left: pulse.x, top: pulse.y }}
      aria-hidden="true"
      onAnimationEnd={() => setPulse(current => current?.id === pulse.id ? null : current)}
    />
  );
}
