import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, Download, Eye } from 'lucide-react';
import HeroMonogramCanvas from './HeroMonogramCanvas';

const RESUME_URL = 'https://drive.google.com/file/d/1qLx-nWtOFreCrE6dYvRPkkVASpIhnuj6/view?usp=sharing';

const DesktopHero = () => {
  const containerRef = useRef(null);
  const monogramRef = useRef(null);
  const degreeTextRef = useRef(null);
  const degreeCircleRef = useRef(null);
  const currentBeatTextRef = useRef(null);
  const currentBeatRef = useRef(1);
  const [currentBeat, setCurrentBeat] = useState(1);
  const [currentTime, setCurrentTime] = useState(() => {
    if (typeof window !== 'undefined') {
      const now = new Date();
      return now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
    return '';
  });

  // Live Clock for Asia/Kolkata (Gandhinagar, IST)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setCurrentTime(timeStr);
    };
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Scroll Progress Tracking for the 300svh pinned container
  // Updates DOM refs & 3D monogram directly to eliminate per-frame React re-renders
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!containerRef.current) {
            ticking = false;
            return;
          }

          const scrollY = typeof window !== 'undefined' ? (window.scrollY || window.pageYOffset || 0) : 0;
          const totalScroll = containerRef.current.offsetHeight - window.innerHeight;

          let progress = 0;
          if (scrollY > 0 && totalScroll > 0) {
            const rect = containerRef.current.getBoundingClientRect();
            const currentScroll = Math.max(0, -rect.top);
            progress = Math.max(0, Math.min(1, currentScroll / totalScroll));
          }

          // Direct Three.js monogram update
          monogramRef.current?.updateProgress(progress);

          // Direct DOM updates for degree counter & circle progress
          const deg = Math.min(360, Math.round(progress * 360));
          if (degreeTextRef.current) {
            degreeTextRef.current.textContent = `${String(deg).padStart(3, '0')}°`;
          }
          if (degreeCircleRef.current) {
            degreeCircleRef.current.style.strokeDashoffset = String(100.5 - 100.5 * progress);
          }

          // 3 Beats driven by scroll progress (only triggers setState when beat changes)
          const newBeat = progress < 0.33 ? 1 : progress < 0.66 ? 2 : 3;
          if (currentBeatTextRef.current) {
            currentBeatTextRef.current.textContent = `0${newBeat}`;
          }
          if (newBeat !== currentBeatRef.current) {
            currentBeatRef.current = newBeat;
            setCurrentBeat(newBeat);
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('hp-intro-done', handleScroll);
    window.addEventListener('hp-intro-reveal-start', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('hp-intro-done', handleScroll);
      window.removeEventListener('hp-intro-reveal-start', handleScroll);
    };
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      data-theme="ink"
      className="relative h-[300svh] w-full bg-[var(--ink-bg,#0B0B08)] text-[var(--ink-text,#E6E4DE)]"
    >
      {/* Sticky Child (100svh Viewport) */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between pt-24 pb-8 px-6 sm:px-10 md:px-16 overflow-hidden select-none">
        
        {/* Top Status & Role Meta */}
        <div className="w-full flex items-center justify-between z-20 shrink-0 gap-4 min-w-0">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[var(--ink-muted,#8A8880)] whitespace-nowrap">
              Full-Stack Developer · UI/UX Designer · Btech CSE'29
            </span>
            <span className="font-mono text-[9px] text-[var(--coral,#F0552D)] tracking-widest mt-0.5 whitespace-nowrap">
              CODINGGITA // GANDHINAGAR
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-4 lg:gap-6 font-mono text-[10px] lg:text-[11px] uppercase tracking-widest text-[var(--ink-muted,#8A8880)] mr-20 md:mr-28 lg:mr-32 shrink-0">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--coral,#F0552D)] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--coral,#F0552D)]" />
              </span>
              <span className="text-[var(--ink-text,#E6E4DE)] whitespace-nowrap">Open for opportunities</span>
            </div>
            <div className="h-3 w-[1px] bg-[var(--ink-border,rgba(138,136,128,0.3))]" />
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span>Gandhinagar</span>
              <span className="text-[var(--ink-text,#E6E4DE)]">{currentTime} IST</span>
            </div>
          </div>
        </div>

        {/* Center Arena: Locked Dead-Center 3D Mark & Positioned Beats */}
        <div className="relative flex-1 w-full my-auto min-h-0">
          
          {/* Centered 3D Monogram Canvas: Locked 100% dead-center in the arena across all beats */}
          <div
            id="hero-monogram-anchor"
            className="absolute inset-0 flex items-center justify-center pointer-events-auto z-10 overflow-visible"
          >
            <HeroMonogramCanvas ref={monogramRef} isMobile={false} currentBeat={currentBeat} />
          </div>

          {/* Beat 1: Flanking Left & Right of the Centered Mark */}
          <AnimatePresence>
            {currentBeat === 1 && (
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none z-20">
                {/* Left: "I design it." */}
                <motion.div
                  key="beat-1-left"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
                  className="text-left pointer-events-auto"
                >
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[var(--coral,#F0552D)] block mb-0.5 xl:mb-1">
                    01 // PHILOSOPHY
                  </span>
                  <h1
                    className="tracking-[-0.04em] text-[var(--ink-text,#E6E4DE)] font-semibold whitespace-nowrap"
                    style={{ fontSize: 'clamp(34px, min(8.5vw, 13.5vh), 136px)', lineHeight: 0.9 }}
                  >
                    I design it.
                  </h1>
                </motion.div>

                {/* Right: "I build it." */}
                <motion.div
                  key="beat-1-right"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
                  className="text-right pointer-events-auto"
                >
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[var(--coral,#F0552D)] block mb-0.5 xl:mb-1">
                    02 // EXECUTION
                  </span>
                  <h2
                    className="tracking-[-0.04em] text-[var(--ink-text,#E6E4DE)] font-semibold whitespace-nowrap"
                    style={{ fontSize: 'clamp(34px, min(8.5vw, 13.5vh), 136px)', lineHeight: 0.9 }}
                  >
                    I build it.
                  </h2>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Beat 3: Top-Left */}
          <AnimatePresence>
            {currentBeat === 3 && (
              <div className="absolute top-1 sm:top-2 left-0 sm:left-2 md:left-4 z-20 pointer-events-none">
                <motion.div
                  key="beat-3-left"
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                  className="text-left max-w-sm sm:max-w-md mr-auto pointer-events-auto"
                >
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[var(--coral,#F0552D)] block mb-1 sm:mb-1.5">
                    BEAT 03 // SHIP TO PRODUCTION
                  </span>
                  <h2
                    className="font-semibold tracking-[-0.04em] text-[var(--ink-text,#E6E4DE)] mb-2"
                    style={{ fontSize: 'clamp(26px, min(5.5vw, 7.5vh), 68px)', lineHeight: 0.95 }}
                  >
                    Then I ship it <br /> myself.
                  </h2>
                  <p className="font-mono text-[10px] sm:text-xs text-[var(--ink-muted,#8A8880)] tracking-widest uppercase">
                    Robust backend logic, clean interfaces, live production deploy.
                  </p>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Beat 2: Bottom-Right (above degree counter) */}
          <AnimatePresence>
            {currentBeat === 2 && (
              <div className="absolute bottom-1 sm:bottom-2 right-0 z-20 pointer-events-none">
                <motion.div
                  key="beat-2-right"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                  className="text-right max-w-sm sm:max-w-md ml-auto pointer-events-auto"
                >
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[var(--coral,#F0552D)] block mb-1 sm:mb-1.5">
                    BEAT 02 // BLUEPRINT &amp; ARCHITECTURE
                  </span>
                  <h2
                    className="font-semibold tracking-[-0.04em] text-[var(--ink-text,#E6E4DE)] mb-2"
                    style={{ fontSize: 'clamp(26px, min(5.5vw, 7.5vh), 68px)', lineHeight: 0.95 }}
                  >
                    Every build starts <br /> as a sketch.
                  </h2>
                  <p className="font-mono text-[10px] sm:text-xs text-[var(--ink-muted,#8A8880)] tracking-widest uppercase">
                    From initial wireframe and system architecture to precision design.
                  </p>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>

        {/* Bottom Strip: Bio, Action Buttons, and Aligned Degree Indicator */}
        <div className="w-full flex flex-col md:flex-row items-center md:items-end justify-between gap-6 z-20 shrink-0">
          
          {/* Bio & Actions */}
          <div className="max-w-xl text-center md:text-left">
            <p className="text-xs sm:text-sm text-[var(--ink-muted,#8A8880)] leading-relaxed mb-4 font-light max-w-lg">
              Full-stack developer and UI/UX designer from Gandhinagar, crafting fast, polished web apps from first wireframe to live deploy.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <a
                href="#work"
                className="px-5 py-2.5 rounded-full bg-[var(--ink-text,#E6E4DE)] text-[var(--ink-bg,#0B0B08)] font-mono text-[10px] sm:text-[11px] uppercase tracking-widest font-bold hover:bg-[var(--coral,#F0552D)] hover:text-white transition-[color,background-color] duration-300 flex items-center gap-1.5"
              >
                <span>Explore Work</span>
                <ArrowDown size={13} />
              </a>

              <a
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full border border-[var(--ink-border,rgba(138,136,128,0.3))] text-[var(--ink-text,#E6E4DE)] font-mono text-[10px] sm:text-[11px] uppercase tracking-widest hover:border-[var(--coral,#F0552D)] hover:text-[var(--coral,#F0552D)] transition-colors flex items-center gap-1.5"
              >
                <Eye size={13} />
                <span>View CV</span>
              </a>

              <a
                href={RESUME_URL}
                target="_blank" rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full border border-[var(--ink-border,rgba(138,136,128,0.3))] text-[var(--ink-text,#E6E4DE)] font-mono text-[10px] sm:text-[11px] uppercase tracking-widest hover:border-[var(--coral,#F0552D)] hover:text-[var(--coral,#F0552D)] transition-colors flex items-center gap-1.5"
              >
                <Download size={13} />
                <span>Download CV</span>
              </a>
            </div>
          </div>

          {/* Right: Degree Counter with 32px Margin */}
          <div className="flex items-center gap-4 shrink-0 self-end md:self-auto">
            <div className="flex flex-col items-end font-mono">
              <div
                ref={degreeTextRef}
                className="text-2xl sm:text-3xl font-light text-[var(--coral,#F0552D)] tracking-tighter"
              >
                000°
              </div>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-[var(--ink-muted,#8A8880)]">
                SCROLL ROTATION
              </span>
            </div>

            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[var(--ink-border,rgba(138,136,128,0.2))] flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="transparent"
                  className="text-[var(--ink-muted,#8A8880)]/20"
                />
                <circle
                  ref={degreeCircleRef}
                  cx="20"
                  cy="20"
                  r="16"
                  stroke="var(--coral, #F0552D)"
                  strokeWidth="2"
                  strokeDasharray={100.5}
                  strokeDashoffset={100.5}
                  fill="transparent"
                  className="transition-all duration-75"
                />
              </svg>
              <span
                ref={currentBeatTextRef}
                className="absolute font-mono text-[8px] sm:text-[9px] text-[var(--ink-text,#E6E4DE)]"
              >
                01
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default React.memo(DesktopHero);
