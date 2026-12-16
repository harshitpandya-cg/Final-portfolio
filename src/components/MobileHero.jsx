import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDown, Download, Eye, ChevronDown } from 'lucide-react';
const RESUME_URL = "https://drive.google.com/file/d/1qLx-nWtOFreCrE6dYvRPkkVASpIhnuj6/view?usp=sharing";

const MobileHero = () => {
  const containerRef = useRef(null);
  const markRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [currentTime, setCurrentTime] = useState(() => {
    if (typeof window !== 'undefined') {
      const now = new Date();
      return now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return '';
  });

  const [fillRevealed, setFillRevealed] = useState(() => Boolean(prefersReduced));
  const [currentMode, setCurrentMode] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-mode') || 'dark';
    }
    return 'dark';
  });

  // Track theme changes for sweep colors
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const mo = new MutationObserver(() => {
      setCurrentMode(document.documentElement.getAttribute('data-mode') || 'dark');
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => mo.disconnect();
  }, []);

  // Live Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Kolkata',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Trigger solid fill sweep after outline finishes drawing (1.35s)
  useEffect(() => {
    if (prefersReduced) return;
    const timer = setTimeout(() => {
      setFillRevealed(true);
    }, 1350);
    return () => clearTimeout(timer);
  }, [prefersReduced]);

  // Subtle deviceorientation parallax (max ±4px, only if supported without permission prompt)
  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;

    // Skip if iOS 13+ permission prompt would be required
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      return;
    }

    let ticking = false;
    let lastGamma = 0;
    let lastBeta = 0;

    const handleOrientation = (e) => {
      if (!ticking && markRef.current) {
        lastGamma = e.gamma || 0;
        lastBeta = e.beta || 0;

        window.requestAnimationFrame(() => {
          if (!markRef.current) {
            ticking = false;
            return;
          }
          // Clamp to max ±4px
          const tiltX = Math.max(-4, Math.min(4, (lastGamma / 45) * 4));
          const tiltY = Math.max(-4, Math.min(4, ((lastBeta - 45) / 45) * 4));
          markRef.current.style.transform = `translate3d(${tiltX.toFixed(1)}px, ${tiltY.toFixed(1)}px, 0)`;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [prefersReduced]);

  // Scroll-linked polish (Normal document flow, transforms via MotionValues, 0 setState)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const markScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const markY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const outlineFade = useTransform(scrollYProgress, [0, 0.7], [0.3, 0.9]);
  const leftLineX = useTransform(scrollYProgress, [0, 1], [0, -22]);
  const rightLineX = useTransform(scrollYProgress, [0, 1], [0, 22]);
  const scrollIndicatorOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

  return (
    <section
      id="hero"
      ref={containerRef}
      data-theme="ink"
      className="relative min-h-[100svh] h-[100svh] w-full flex flex-col justify-between pt-16 sm:pt-20 pb-4 px-4 sm:px-6 select-none overflow-hidden bg-[var(--ink-bg,#0B0B08)] text-[var(--ink-text,#E6E4DE)]"
    >
      {/* ── Top Status Row ── */}
      <div className="w-full flex items-center justify-between z-20 shrink-0 gap-2">
        <div className="flex flex-col min-w-0 pr-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-muted,#8A8880)] truncate">
            Full-Stack Dev · UI/UX Designer
          </span>
          <span className="font-mono text-[8px] sm:text-[9px] text-[var(--coral,#F0552D)] tracking-widest mt-0.5">
            CODINGGITA // GANDHINAGAR
          </span>
        </div>

        <div className="flex flex-col items-end shrink-0 font-mono text-[9px] uppercase tracking-wider text-[var(--ink-muted,#8A8880)]">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--coral,#F0552D)] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--coral,#F0552D)]" />
            </span>
            <span className="text-[var(--ink-text,#E6E4DE)] text-[8px] sm:text-[9px]">Open</span>
          </div>
          <span className="text-[8px] text-[var(--ink-muted,#8A8880)] mt-0.5">
            {currentTime} IST
          </span>
        </div>
      </div>

      {/* ── Middle Arena: Stacked "I design it." / HP Mark / "I build it." ── */}
      <div className="relative flex-1 w-full my-auto flex flex-col justify-center items-center py-2 min-h-0">
        
        {/* Line 1: "I design it." (Left aligned) */}
        <motion.div
          style={{ x: prefersReduced ? 0 : leftLineX }}
          className="w-full text-left z-20 pl-1 sm:pl-2"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--coral,#F0552D)] block mb-0.5">
            01 // PHILOSOPHY
          </span>
          <h1
            className="tracking-[-0.04em] text-[var(--ink-text,#E6E4DE)] font-semibold"
            style={{ fontSize: 'clamp(28px, min(8vw, 6vh), 54px)', lineHeight: 0.95 }}
          >
            I design it.
          </h1>
        </motion.div>

        {/* Center: Dimensional SVG HP Mark with 4-Phase Animation */}
        <motion.div
          id="hero-monogram-anchor"
          style={{
            scale: prefersReduced ? 1 : markScale,
            y: prefersReduced ? 0 : markY,
          }}
          className="relative my-2 sm:my-3 flex items-center justify-center z-10"
        >
          {/* Subtle Ambient Radial Glow (clamped to max 32px blur for phone performance) */}
          <div
            className="absolute w-36 h-36 rounded-full pointer-events-none opacity-40 blur-xl"
            style={{
              background: 'radial-gradient(circle, rgba(240,85,45,0.25) 0%, transparent 70%)',
            }}
          />

          <div
            ref={markRef}
            className="relative w-[150px] sm:w-[180px] h-[120px] sm:h-[144px] transition-transform duration-100 ease-out"
          >
            <svg
              viewBox="0 0 120 100"
              className="w-full h-full overflow-visible drop-shadow-xl"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Diagonal Light Sweep Gradient matching steel-shield shine */}
                <linearGradient id="lightSweep" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="38%" stopColor="transparent" />
                  <stop offset="46%" stopColor={currentMode === 'light' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(185, 190, 197, 0.75)'} />
                  <stop offset="52%" stopColor="transparent" />
                  <stop offset="57%" stopColor="transparent" />
                  <stop offset="61%" stopColor={currentMode === 'light' ? 'rgba(255, 255, 255, 0.95)' : 'rgba(185, 190, 197, 0.9)'} />
                  <stop offset="65%" stopColor="transparent" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>

                {/* Sweep Mask bounded to mark shape */}
                <mask id="hpMarkMask">
                  <path
                    d="M 16,8 H 31 V 92 H 16 Z M 31,44 H 49 V 56 H 31 Z M 49,8 H 64 V 92 H 49 Z M 64.5,47 H 69.5 V 53 H 64.5 Z M 70,8 H 85 V 92 H 70 Z M 85,8 H 104 V 48 H 85 Z M 91,18 H 98 V 38 H 91 Z"
                    fill="#fff"
                    fillRule="evenodd"
                  />
                </mask>
              </defs>

              {/* ── 3D FAKE EXTRUSION: Shadow Layer (Offset +6px, +6px) ── */}
              <g
                transform="translate(6, 6)"
                opacity="0.22"
                style={{
                  clipPath: fillRevealed ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
                  transition: prefersReduced ? 'none' : 'clip-path 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <path
                  d="M 16,8 H 31 V 92 H 16 Z M 31,44 H 49 V 56 H 31 Z M 49,8 H 64 V 92 H 49 Z M 64.5,47 H 69.5 V 53 H 64.5 Z M 70,8 H 85 V 92 H 70 Z M 85,8 H 104 V 48 H 85 Z M 91,18 H 98 V 38 H 91 Z"
                  fill="#000000"
                  fillRule="evenodd"
                />
              </g>

              {/* ── 3D FAKE EXTRUSION: Side Extrusion Layer (Offset +3px, +3px) ── */}
              <g
                transform="translate(3, 3)"
                opacity="0.45"
                style={{
                  clipPath: fillRevealed ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
                  transition: prefersReduced ? 'none' : 'clip-path 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <path
                  d="M 16,8 H 31 V 92 H 16 Z M 49,8 H 64 V 92 H 49 Z M 70,8 H 85 V 92 H 70 Z M 85,8 H 104 V 48 H 85 Z M 91,18 H 98 V 38 H 91 Z"
                  fill="var(--ink-muted, #8A8880)"
                  fillRule="evenodd"
                />
                <path d="M 31,44 H 49 V 56 H 31 Z" fill="#D63B13" />
                <path d="M 64.5,47 H 69.5 V 53 H 64.5 Z" fill="#D63B13" />
              </g>

              {/* ── Phase 2: Solid Front Fill Layer (Sweeps in Left to Right) ── */}
              <g
                style={{
                  clipPath: fillRevealed ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
                  transition: prefersReduced ? 'none' : 'clip-path 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* H Stems and P Stem & Loop */}
                <path
                  d="M 16,8 H 31 V 92 H 16 Z M 49,8 H 64 V 92 H 49 Z M 70,8 H 85 V 92 H 70 Z M 85,8 H 104 V 48 H 85 Z M 91,18 H 98 V 38 H 91 Z"
                  fill="var(--ink-text, #E6E4DE)"
                  fillRule="evenodd"
                  className="transition-colors duration-300"
                />

                {/* Coral Crossbar & Accent Square */}
                <path d="M 31,44 H 49 V 56 H 31 Z" fill="var(--coral, #F0552D)" />
                <path d="M 64.5,47 H 69.5 V 53 H 64.5 Z" fill="var(--coral, #F0552D)" />
              </g>

              {/* ── Phase 3: Light Sweep Sheen (Passes diagonally every 5s) ── */}
              {fillRevealed && !prefersReduced && (
                <g mask="url(#hpMarkMask)">
                  <rect
                    x="-80"
                    y="-40"
                    width="280"
                    height="180"
                    fill="url(#lightSweep)"
                    className="animate-mobile-sweep pointer-events-none"
                  />
                </g>
              )}

              {/* ── Phase 1 & 4: Coral Outline Draw & Scroll-Linked Glow ── */}
              <g
                stroke="var(--coral, #F0552D)"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                {/* H Left */}
                <path
                  d="M 16,8 H 31 V 92 H 16 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
                {/* H Crossbar */}
                <path
                  d="M 31,44 H 49 V 56 H 31 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
                {/* H Right */}
                <path
                  d="M 49,8 H 64 V 92 H 49 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
                {/* Accent Cube */}
                <path
                  d="M 64.5,47 H 69.5 V 53 H 64.5 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
                {/* P Stem */}
                <path
                  d="M 70,8 H 85 V 92 H 70 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
                {/* P Loop */}
                <path
                  d="M 85,8 H 104 V 48 H 85 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
                {/* P Inner Hole */}
                <path
                  d="M 91,18 H 98 V 38 H 91 Z"
                  className={prefersReduced ? '' : 'animate-draw-outline'}
                />
              </g>

              {/* Scroll-Linked Outline Intensification Layer */}
              {!prefersReduced && (
                <motion.g
                  style={{ opacity: outlineFade }}
                  stroke="var(--coral, #F0552D)"
                  strokeWidth="2"
                  fill="none"
                  pointerEvents="none"
                >
                  <path
                    d="M 16,8 H 31 V 92 H 16 Z M 31,44 H 49 V 56 H 31 Z M 49,8 H 64 V 92 H 49 Z M 64.5,47 H 69.5 V 53 H 64.5 Z M 70,8 H 85 V 92 H 70 Z M 85,8 H 104 V 48 H 85 Z M 91,18 H 98 V 38 H 91 Z"
                    fillRule="evenodd"
                  />
                </motion.g>
              )}
            </svg>
          </div>
        </motion.div>

        {/* Line 2: "I build it." (Right aligned) */}
        <motion.div
          style={{ x: prefersReduced ? 0 : rightLineX }}
          className="w-full text-right z-20 pr-1 sm:pr-2"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--coral,#F0552D)] block mb-0.5">
            02 // EXECUTION
          </span>
          <h2
            className="tracking-[-0.04em] text-[var(--ink-text,#E6E4DE)] font-semibold"
            style={{ fontSize: 'clamp(28px, min(8vw, 6vh), 54px)', lineHeight: 0.95 }}
          >
            I build it.
          </h2>
        </motion.div>

      </div>

      {/* ── Bottom Strip: Bio, Action Buttons, and Scroll Progress ── */}
      <div className="w-full flex flex-col z-20 shrink-0 gap-3">
        {/* Bio */}
        <p className="text-[11px] sm:text-xs text-[var(--ink-muted,#8A8880)] leading-relaxed font-light max-w-sm mx-auto text-center">
          Full-stack developer and UI/UX designer from Gandhinagar, crafting fast, polished web apps from first wireframe to live deploy.
        </p>

        {/* 3 Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <a
            href="#work"
            className="px-3.5 sm:px-4 py-2 rounded-full bg-[var(--ink-text,#E6E4DE)] text-[var(--ink-bg,#0B0B08)] font-mono text-[10px] uppercase tracking-wider font-bold active:scale-95 transition-all flex items-center gap-1 shadow-md"
          >
            <span>Explore Work</span>
            <ArrowDown size={11} />
          </a>

          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-full border border-[var(--ink-border,rgba(138,136,128,0.3))] text-[var(--ink-text,#E6E4DE)] font-mono text-[10px] uppercase tracking-wider active:scale-95 transition-colors flex items-center gap-1"
          >
            <Eye size={11} />
            <span>View CV</span>
          </a>

          <a
            href={RESUME_URL}
            target="_blank" rel="noopener noreferrer"
            className="px-3 py-2 rounded-full border border-[var(--ink-border,rgba(138,136,128,0.3))] text-[var(--ink-text,#E6E4DE)] font-mono text-[10px] uppercase tracking-wider active:scale-95 transition-colors flex items-center gap-1"
          >
            <Download size={11} />
            <span>Download CV</span>
          </a>
        </div>

        {/* Replaced Degree Counter with Simple Scroll Progress Line + SCROLL + Chevron */}
        <motion.div
          style={{ opacity: prefersReduced ? 1 : scrollIndicatorOpacity }}
          className="flex flex-col items-center justify-center pt-1 pb-0.5 text-[var(--ink-muted,#8A8880)] pointer-events-none"
        >
          <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.25em]">
            <span className="w-6 h-[1px] bg-[var(--coral,#F0552D)]/60" />
            <span className="text-[var(--coral,#F0552D)] font-bold">SCROLL</span>
            <span className="w-6 h-[1px] bg-[var(--coral,#F0552D)]/60" />
          </div>
          <ChevronDown size={14} className="text-[var(--coral,#F0552D)] animate-bounce mt-0.5" />
        </motion.div>
      </div>

      {/* Embedded Mobile SVG Animation Styles */}
      <style>{`
        /* Phase 1: SVG Outline Draw */
        .animate-draw-outline {
          stroke-dasharray: 480;
          stroke-dashoffset: 480;
          animation: drawOutline 1.35s cubic-bezier(0.65, 0, 0.35, 1) forwards;
        }

        @keyframes drawOutline {
          to {
            stroke-dashoffset: 0;
          }
        }

        /* Phase 3: Light Sweep passing across the mark every 5s */
        .animate-mobile-sweep {
          animation: mobileSweep 5s ease-in-out infinite;
          transform-origin: center;
        }

        @keyframes mobileSweep {
          0%, 20% {
            transform: translateX(-160%) rotate(25deg);
          }
          45%, 100% {
            transform: translateX(180%) rotate(25deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-draw-outline {
            stroke-dashoffset: 0 !important;
            animation: none !important;
          }
          .animate-mobile-sweep {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
};

export default React.memo(MobileHero);
