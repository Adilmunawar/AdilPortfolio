'use client';
import { useEffect, useState } from 'react';

interface ZenithOrbProps {
  onClick: () => void;
  onIntent?: () => void;
  isOpen: boolean;
}

/**
 * The floating "Ask Zenith" pill (.zl in site.css). On the home page it steps aside while the hero or the
 * #zenith console is on screen, since both already invite a question; elsewhere it is always available.
 */
export const ZenithOrb = ({ onClick, onIntent, isOpen }: ZenithOrbProps) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const zsec = document.getElementById('zenith');
    const hero = document.getElementById('hero');
    if (!zsec && !hero) return;
    let consoleOn = false;
    let heroOn = false;
    const sync = () => setHidden(consoleOn || heroOn);
    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((es) => {
          for (const e of es) {
            if (e.target === zsec) consoleOn = e.isIntersecting;
            if (e.target === hero) heroOn = e.isIntersecting && e.intersectionRatio > 0.5;
          }
          sync();
        }, { threshold: [0, 0.5, 1], rootMargin: '0px 0px -20% 0px' })
      : null;
    if (zsec) io?.observe(zsec);
    if (hero) io?.observe(hero);
    return () => io?.disconnect();
  }, []);

  if (isOpen) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={onIntent}
      onTouchStart={onIntent}
      onFocus={onIntent}
      aria-label="Ask Zenith, the site assistant"
      className={hidden ? 'zl hidden' : 'zl'}
      tabIndex={hidden ? -1 : 0}
    >
      <i aria-hidden="true" />
      <span>Ask Zenith</span>
    </button>
  );
};
