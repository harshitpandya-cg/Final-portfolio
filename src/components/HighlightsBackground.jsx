import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const FloatingLines = lazy(() => import('./FloatingLines/FloatingLines'));

const HighlightsBackground = () => {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [shouldMount, setShouldMount] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sectionIsLight, setSectionIsLight] = useState(false);

  const isCapable =
    typeof window !== 'undefined' &&
    !prefersReduced &&
    window.innerWidth >= 1024 &&
    window.matchMedia?.('(pointer: fine)').matches &&
    !navigator.connection?.saveData &&
    (navigator.deviceMemory === undefined || navigator.deviceMemory >= 4) &&
    (navigator.hardwareConcurrency === undefined || navigator.hardwareConcurrency >= 4) &&
    Boolean(window.WebGL2RenderingContext);

  useEffect(() => {
    if (!isCapable || unavailable || !containerRef.current) return undefined;
    let idleId = null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const mount = () => setShouldMount(true);
          if ('requestIdleCallback' in window) {
            idleId = window.requestIdleCallback(mount, { timeout: 400 });
          } else {
            idleId = setTimeout(mount, 50);
          }
        } else {
          setShouldMount(false);
        }
      },
      { rootMargin: '100% 0px' }
    );
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      if (idleId !== null) {
        if ('cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
        else clearTimeout(idleId);
      }
    };
  }, [isCapable, unavailable]);

  useEffect(() => {
    const syncPause = () => {
      const menuOpen = document.documentElement.hasAttribute('data-menu-open');
      setIsPaused(menuOpen || document.hidden);
    };
    syncPause();
    const obs = new MutationObserver(syncPause);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-menu-open'] });
    document.addEventListener('visibilitychange', syncPause);
    return () => {
      obs.disconnect();
      document.removeEventListener('visibilitychange', syncPause);
    };
  }, []);

  // Read actual computed background luminance of parent section
  useEffect(() => {
    const syncTheme = () => {
      const parent = containerRef.current?.parentElement;
      if (!parent) return;
      const bg = getComputedStyle(parent).backgroundColor;
      const match = bg.match(/\d+/g);
      if (match && match.length >= 3) {
        const [r, g, b] = match.map(Number);
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        setSectionIsLight(lum > 0.5);
      }
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'class'] });
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 bg-transparent"
    >
      {isCapable && !unavailable && shouldMount && (
        <Suspense fallback={null}>
          <FloatingLines
            enabledWaves={['middle', 'bottom']}
            lineCount={[8, 6]}
            lineDistance={5}
            linesGradient={['#F0552D', '#FF9A5C', '#8A8880']}
            lineWidth={1}
            glow={0.4}
            brightness={1}
            animationSpeed={0.6}
            amplitude={0.8}
            depthOfField={0.5}
            edgeFade={0.35}
            opacity={0.45}
            interactive
            bendRadius={5}
            bendStrength={-0.5}
            mouseDamping={0.06}
            parallax
            parallaxStrength={0.15}
            clickSwirl={false}
            intro
            dpr={1.25}
            mixBlendMode="normal"
            lightMode={sectionIsLight}
            paused={isPaused}
            onUnavailable={() => setUnavailable(true)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default HighlightsBackground;
