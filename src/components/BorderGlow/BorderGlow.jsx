import React, { useRef, useCallback, useEffect, useState } from 'react';
import './BorderGlow.css';

function parseHSL(hslStr) {
  const match = hslStr.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 14, s: 90, l: 58 };
  return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) };
}

function buildGlowVars(glowColor, intensity) {
  const { h, s, l } = parseHSL(glowColor);
  const base = `${h}deg ${s}% ${l}%`;
  const opacities = [100, 60, 50, 40, 30, 20, 10];
  const keys = ['', '-60', '-50', '-40', '-30', '-20', '-10'];
  const vars = {};
  for (let i = 0; i < opacities.length; i++) {
    vars[`--glow-color${keys[i]}`] = `hsl(${base} / ${Math.min(opacities[i] * intensity, 100)}%)`;
  }
  return vars;
}

const GRADIENT_POSITIONS = ['80% 55%', '69% 34%', '8% 6%', '41% 38%', '86% 85%', '82% 18%', '51% 4%'];
const GRADIENT_KEYS = ['--gradient-one', '--gradient-two', '--gradient-three', '--gradient-four', '--gradient-five', '--gradient-six', '--gradient-seven'];
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];

function buildGradientVars(colors) {
  const vars = {};
  for (let i = 0; i < 7; i++) {
    const c = colors[Math.min(COLOR_MAP[i], colors.length - 1)];
    vars[GRADIENT_KEYS[i]] = `radial-gradient(at ${GRADIENT_POSITIONS[i]}, ${c} 0px, transparent 50%)`;
  }
  vars['--gradient-base'] = `linear-gradient(${colors[0]} 0 100%)`;
  return vars;
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

const BorderGlow = ({
  children,
  className = '',
  edgeSensitivity = 34,
  glowColor = '14 90 58',
  backgroundColor = 'var(--ink-bg, #0B0B08)',
  surface = 'dark',
  borderRadius = 16,
  glowRadius = 20,
  glowIntensity = 0.9,
  coneSpread = 26,
  sweepDelay = 0,
  colors = ['#F0552D', '#FFB75E', '#E6E4DE'],
  fillOpacity = 0.35,
  style = {},
}) => {
  const cardRef = useRef(null);
  const rafPointerRef = useRef(null);
  const [sweepActive, setSweepActive] = useState(false);

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const card = cardRef.current;
    if (!card) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafPointerRef.current !== null) return;
    rafPointerRef.current = requestAnimationFrame(() => {
      rafPointerRef.current = null;
      const rect = card.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = x - cx;
      const dy = y - cy;

      let kx = Infinity;
      let ky = Infinity;
      if (dx !== 0) kx = cx / Math.abs(dx);
      if (dy !== 0) ky = cy / Math.abs(dy);
      const closeness = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);

      let angleDeg = 0;
      if (dx !== 0 || dy !== 0) {
        angleDeg = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        if (angleDeg < 0) angleDeg += 360;
      }

      card.style.setProperty('--edge-proximity', `${(closeness * 100).toFixed(2)}`);
      card.style.setProperty('--cursor-angle', `${angleDeg.toFixed(2)}deg`);
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (rafPointerRef.current !== null) {
      cancelAnimationFrame(rafPointerRef.current);
      rafPointerRef.current = null;
    }
    if (cardRef.current) {
      cardRef.current.style.setProperty('--edge-proximity', '0');
    }
  }, []);

  // One-time intro sweep when card enters viewport
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return undefined;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') return undefined;

    let hasSwept = false;
    let rafSweep = null;
    let delayTimer = null;

    const runSweep = () => {
      const startTime = performance.now();
      setSweepActive(true);
      card.style.setProperty('--edge-proximity', '80');

      const step = (now) => {
        const elapsed = now - startTime;
        if (elapsed < 500) {
          const t = easeOutCubic(elapsed / 500);
          card.style.setProperty('--cursor-angle', `${110 + 70 * t}deg`);
        } else if (elapsed < 1600) {
          const t = easeInOutCubic((elapsed - 500) / 1100);
          card.style.setProperty('--cursor-angle', `${180 + 260 * t}deg`);
        } else {
          card.style.setProperty('--edge-proximity', '0');
          setSweepActive(false);
          return;
        }
        rafSweep = requestAnimationFrame(step);
      };
      rafSweep = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasSwept) {
          hasSwept = true;
          observer.disconnect();
          delayTimer = setTimeout(runSweep, sweepDelay);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(card);

    return () => {
      observer.disconnect();
      if (delayTimer) clearTimeout(delayTimer);
      if (rafSweep !== null) cancelAnimationFrame(rafSweep);
      if (rafPointerRef.current !== null) cancelAnimationFrame(rafPointerRef.current);
    };
  }, [sweepDelay]);

  const glowVars = buildGlowVars(glowColor, glowIntensity);
  const gradientVars = buildGradientVars(colors);

  return (
    <div
      ref={cardRef}
      data-surface={surface}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`border-glow-card ${sweepActive ? 'sweep-active' : ''} ${className}`}
      style={{
        '--card-bg': backgroundColor,
        '--edge-sensitivity': edgeSensitivity,
        '--border-radius': `${borderRadius}px`,
        '--glow-padding': `${glowRadius}px`,
        '--cone-spread': coneSpread,
        '--fill-opacity': fillOpacity,
        ...glowVars,
        ...gradientVars,
        ...style,
      }}
    >
      <span className="edge-light" aria-hidden="true" />
      <div className="border-glow-inner">{children}</div>
    </div>
  );
};

export default BorderGlow;
