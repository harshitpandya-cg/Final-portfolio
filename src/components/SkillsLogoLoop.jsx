import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import LogoLoop from './LogoLoop';

const SkillsLogoLoop = ({ categories }) => {
  const wrapperRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [fadeOutColor, setFadeOutColor] = useState('#0B0B08');

  // Deduplicate skills across all 4 categories while preserving original order
  const loopLogos = useMemo(() => {
    const seen = new Set();
    const items = [];
    for (const cat of categories) {
      for (const skill of cat.skills) {
        const key = skill.name.trim().toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({
          node: (
            <span className="inline-flex items-center justify-center w-10 h-10 md:w-12 md:h-12 text-[var(--ink-text,#E6E4DE)] [&>svg]:w-8 [&>svg]:h-8 md:[&>svg]:w-11 md:[&>svg]:h-11 transition-transform duration-200">
              {skill.icon}
            </span>
          ),
          title: skill.name,
        });
      }
    }
    return items;
  }, [categories]);

  // Observe viewport visibility
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Observe tab visibility
  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Responsive breakpoint
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Sync fadeOutColor with current theme CSS variable (--ink-bg)
  useEffect(() => {
    const readBg = () => {
      const val = getComputedStyle(document.documentElement)
        .getPropertyValue('--ink-bg')
        .trim();
      if (val) setFadeOutColor(val);
    };
    readBg();

    const observer = new MutationObserver(() => {
      readBg();
      setTimeout(readBg, 350);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const logoHeight = isMobile ? 36 : 48;
  const gap = isMobile ? 36 : 48;
  const activeSpeed = isInView && isTabVisible ? (isMobile ? 50 : 70) : 0;

  return (
    <div
      ref={wrapperRef}
      style={{
        contain: 'layout paint',
        paddingTop: 'clamp(20px, 3vw, 36px)',
        paddingBottom: 'clamp(20px, 3vw, 36px)',
        minHeight: `${logoHeight + 48}px`,
      }}
      className="relative w-full mt-12 border-t border-b border-[var(--ink-border,rgba(138,136,128,0.2))] overflow-hidden"
    >
      {prefersReduced ? (
        <div
          aria-label="Skills and technologies"
          className="flex flex-wrap items-center justify-center gap-6 px-4"
        >
          {loopLogos.map((item) => (
            <div
              key={item.title}
              title={item.title}
              className="inline-flex items-center justify-center w-9 h-9"
            >
              {item.node}
            </div>
          ))}
        </div>
      ) : (
        <LogoLoop
          logos={loopLogos}
          direction="left"
          speed={activeSpeed}
          logoHeight={logoHeight}
          gap={gap}
          hoverSpeed={isMobile ? undefined : 0}
          scaleOnHover={!isMobile}
          fadeOut
          fadeOutColor={fadeOutColor}
          ariaLabel="Skills and technologies"
        />
      )}
    </div>
  );
};

export default SkillsLogoLoop;
