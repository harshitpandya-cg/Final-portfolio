import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import ScrollVelocity from './ScrollVelocity/ScrollVelocity';
import { MARQUEE_ROWS } from '../data/marqueeRows';

const CoralDiamond = () => (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    className="inline-block align-middle mx-[0.35em]"
    style={{ width: '0.28em', height: '0.28em', color: '#F0552D' }}
  >
    <polygon points="8,0 16,8 8,16 0,8" fill="#F0552D" />
  </svg>
);

const AboutMarqueeBand = () => {
  const bandRef = useRef(null);
  const isInView = useInView(bandRef, { amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const syncMenu = () => {
      setIsMenuOpen(document.documentElement.hasAttribute('data-menu-open'));
    };
    syncMenu();
    const obs = new MutationObserver(syncMenu);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-menu-open'] });
    return () => obs.disconnect();
  }, []);

  const marqueeNodes = useMemo(
    () =>
      MARQUEE_ROWS.map((row, rowIdx) => (
        <span key={rowIdx} className="inline-flex items-center tracking-[-0.04em]">
          {row.map((role, i) => (
            <React.Fragment key={role}>
              <span>{role}</span>
              {i < row.length - 1 && <CoralDiamond />}
            </React.Fragment>
          ))}
        </span>
      )),
    []
  );

  const isPaused = !isInView || !isTabVisible || isMenuOpen;

  return (
    <section
      ref={bandRef}
      data-theme="ink"
      aria-label="Roles"
      style={{ paddingBlock: 'clamp(24px, 4vh, 48px)' }}
      className="relative w-full bg-[var(--ink-bg,#0B0B08)] text-[var(--ink-text,#E6E4DE)] border-t border-b border-[var(--ink-border,rgba(138,136,128,0.2))] overflow-hidden select-none"
    >
      {/* Visually hidden accessible summary */}
      <p className="sr-only">
        Roles: {MARQUEE_ROWS.flat().join(', ')}.
      </p>

      {prefersReduced ? (
        <div
          aria-hidden="true"
          style={{ fontSize: 'clamp(28px, 5.5vw, 72px)', lineHeight: 1.2 }}
          className="flex flex-wrap items-center justify-center gap-y-2 px-5 font-semibold tracking-[-0.04em] text-center"
        >
          {MARQUEE_ROWS.flat().map((role, idx, arr) => (
            <React.Fragment key={role}>
              <span>{role}</span>
              {idx < arr.length - 1 && <CoralDiamond />}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <div aria-hidden="true" style={{ touchAction: 'pan-y' }}>
          <ScrollVelocity
            texts={marqueeNodes}
            velocity={isMobile ? 45 : 70}
            paused={isPaused}
            skewWithVelocity={10}
            scaleWithVelocity={0.08}
            draggable
            pauseOnHover
            outlineAlternate
            fadeEdges
            fontSize="clamp(44px, 7.5vw, 120px)"
            fontWeight={600}
            gap={40}
            numCopies={4}
            separator={<CoralDiamond />}
            velocityMapping={{ input: [0, 1000], output: [0, 4] }}
            color="var(--ink-text, #E6E4DE)"
          />
        </div>
      )}
    </section>
  );
};

export default AboutMarqueeBand;
