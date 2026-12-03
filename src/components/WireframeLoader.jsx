import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

const TAGLINES = [
  'FULL-STACK ARCHITECT',
  'UI/UX DESIGNER',
  'SYSTEMS DEVELOPER',
  'CREATIVE CODER',
];

const WireframeLoader = ({ onStartReveal, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [targetCoords, setTargetCoords] = useState({ x: 0, y: 0, scale: 0.45 });
  const [tilt, setTilt] = useState({ x: 0, y: 0, rx: 0, ry: 0 });

  const progressRef = useRef(0);
  const isHoldingRef = useRef(false);
  const hasTriggeredRevealRef = useRef(false);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(null);

  // Measure target hero mark coordinates
  const getTargetHeroCoords = useCallback(() => {
    if (typeof window === 'undefined') return { x: 0, y: 0, scale: 0.45 };
    const anchor = document.getElementById('hero-monogram-anchor');
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight * 0.48;
    let tScale = 0.45;

    if (anchor) {
      const rect = anchor.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        tx = rect.left + rect.width / 2;
        ty = rect.top + rect.height / 2;
        // Compare to loader's 140px monogram frame
        const targetDim = Math.min(rect.width * 0.48, rect.height * 0.48);
        tScale = Math.max(0.2, Math.min(0.9, targetDim / 140));
      }
    }
    return { x: tx, y: ty, scale: tScale };
  }, []);

  // Trigger the zoom-out reveal into the hero mark
  const triggerReveal = useCallback(() => {
    if (hasTriggeredRevealRef.current) return;
    hasTriggeredRevealRef.current = true;
    setProgress(100);
    progressRef.current = 100;

    const coords = getTargetHeroCoords();
    setTargetCoords(coords);
    setIsRevealing(true);

    if (onStartReveal) {
      onStartReveal({ duration: 1400, targetX: coords.x, targetY: coords.y });
    }

    setTimeout(() => {
      onComplete();
    }, 1400);
  }, [getTargetHeroCoords, onStartReveal, onComplete]);

  // Pointer move tilt physics (±10px translate, ±6deg rotate)
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (isRevealing) return;
      const nx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const ny = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      setTilt({
        x: nx * 10,
        y: ny * 10,
        rx: -ny * 6,
        ry: nx * 6,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isRevealing]);

  // Keyboard shortcut listeners (Space = hold to accelerate, Esc / Enter = skip)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        triggerReveal();
      } else if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        isHoldingRef.current = true;
        setIsHolding(true);
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        isHoldingRef.current = false;
        setIsHolding(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [triggerReveal]);

  // Counter and build animation loop (2.4s normal auto-run, ~1.2s when held)
  useEffect(() => {
    lastTimeRef.current = performance.now();

    const loop = (now) => {
      const dt = Math.min(now - lastTimeRef.current, 64);
      lastTimeRef.current = now;

      // Normal speed: ~2400ms -> 100 / 2400 = ~0.0416% per ms
      // Held speed: ~1200ms -> 100 / 1200 = ~0.0833% per ms
      const speed = isHoldingRef.current ? 0.085 : 0.042;
      const nextProgress = Math.min(100, progressRef.current + dt * speed);
      progressRef.current = nextProgress;
      setProgress(nextProgress);

      if (nextProgress < 100) {
        animFrameRef.current = requestAnimationFrame(loop);
      } else {
        triggerReveal();
      }
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [triggerReveal]);

  // Determine current active role tagline based on progress quartile
  const activeTaglineIndex = Math.min(
    TAGLINES.length - 1,
    Math.floor((progress / 100) * TAGLINES.length)
  );

  // Compute monogram translate delta for reveal
  const dx = isRevealing ? targetCoords.x - (typeof window !== 'undefined' ? window.innerWidth / 2 : 0) : 0;
  const dy = isRevealing ? targetCoords.y - (typeof window !== 'undefined' ? window.innerHeight / 2 : 0) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio initialization loader"
      style={{
        clipPath: isRevealing
          ? `circle(0% at ${targetCoords.x}px ${targetCoords.y}px)`
          : 'circle(150% at 50% 50%)',
        transition: isRevealing ? 'clip-path 1.4s cubic-bezier(0.76, 0, 0.24, 1)' : 'none',
        willChange: 'clip-path, transform, opacity',
      }}
      className="fixed inset-0 z-[99999] bg-[#0B0B08] flex flex-col items-center justify-center select-none overflow-hidden"
    >
      {/* Background Architectural Blueprint Grid */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #8A8880 1px, transparent 1px), linear-gradient(to bottom, #8A8880 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Radial Center Ambient Vignette */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(240,85,45,0.12) 0%, transparent 65%)',
        }}
      />

      {/* Top Header Information Strip */}
      <div
        className={`absolute top-6 sm:top-8 left-6 sm:left-10 right-6 sm:right-10 flex justify-between items-center font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#8A8880]/70 transition-opacity duration-300 ${
          isRevealing ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--coral,#F0552D)] animate-pulse" />
          <span>INITIALIZING SYSTEM</span>
        </div>
        <span className="hidden sm:inline text-[#8A8880]/40">HP // ARCHITECTURAL SPEC 2026</span>
        <span>GANDHINAGAR, IN</span>
      </div>

      {/* Interactive Centered Arena: Tilts with cursor, zooms into hero mark on reveal */}
      <div
        style={{
          transform: isRevealing
            ? `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${targetCoords.scale})`
            : `perspective(700px) translate3d(${tilt.x.toFixed(1)}px, ${tilt.y.toFixed(1)}px, 0) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
          opacity: isRevealing ? 0 : 1,
          transition: isRevealing
            ? 'transform 1.4s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.5s cubic-bezier(0.76, 0, 0.24, 1) 0.85s'
            : 'transform 0.12s ease-out',
          willChange: 'transform, opacity',
        }}
        className="relative z-10 flex flex-col items-center pointer-events-none"
      >
        {/* Architectural Wireframe Monogram SVG */}
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 mb-6 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Outer Technical Calibration Ring */}
            <circle
              cx="50"
              cy="50"
              r="47"
              stroke="#8A8880"
              strokeWidth="0.8"
              strokeDasharray="3 5"
              className="opacity-35"
            />

            {/* Corner Alignment Crosshairs */}
            <line x1="50" y1="0" x2="50" y2="6" stroke="#8A8880" strokeWidth="1" opacity="0.5" />
            <line x1="50" y1="94" x2="50" y2="100" stroke="#8A8880" strokeWidth="1" opacity="0.5" />
            <line x1="0" y1="50" x2="6" y2="50" stroke="#8A8880" strokeWidth="1" opacity="0.5" />
            <line x1="94" y1="50" x2="100" y2="50" stroke="#8A8880" strokeWidth="1" opacity="0.5" />

            {/* H - Left Stem Outline */}
            <motion.path
              d="M 18 18 L 30 18 L 30 82 L 18 82 Z"
              stroke="#E6E4DE"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: progress / 100, opacity: 1 }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />

            {/* H-P Bridge Bar (Accent Coral) */}
            <motion.path
              d="M 30 44 L 46 44 L 46 56 L 30 56 Z"
              stroke="#F0552D"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: progress / 100, opacity: 1 }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />

            {/* H Right / P Left Stem Outline */}
            <motion.path
              d="M 46 18 L 58 18 L 58 82 L 46 82 Z"
              stroke="#E6E4DE"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: progress / 100, opacity: 1 }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />

            {/* P Head Loop Outline */}
            <motion.path
              d="M 58 18 L 82 18 L 82 52 L 58 52 Z M 58 30 L 70 30 L 70 40 L 58 40 Z"
              stroke="#E6E4DE"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: progress / 100, opacity: 1 }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />

            {/* Center Axis Reference Dot */}
            <circle cx="50" cy="50" r="1.5" fill="#F0552D" opacity={progress > 30 ? 1 : 0} />
          </svg>
        </div>

        {/* Live Degree Counter (000° to 100°) & Calibration Label */}
        <div className="flex flex-col items-center">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-4xl sm:text-5xl font-light text-[var(--coral,#F0552D)] tracking-tight">
              {String(Math.min(100, Math.floor(progress))).padStart(3, '0')}°
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8A8880]">
              ROT / CALIB
            </span>
          </div>

          {/* Cycling Role Tagline (Full-Stack Architect, UI/UX Designer, etc.) */}
          <div className="h-5 mt-2 flex items-center justify-center overflow-hidden">
            <span
              key={activeTaglineIndex}
              className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#E6E4DE]/90 transition-all duration-200"
            >
              {TAGLINES[activeTaglineIndex]}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Bottom Bar */}
      <div
        className={`absolute bottom-6 sm:bottom-8 left-6 sm:left-10 right-6 sm:right-10 flex flex-col sm:flex-row justify-between items-center gap-4 transition-opacity duration-300 ${
          isRevealing ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Left: Device & Location Spec */}
        <div className="hidden sm:flex items-center gap-4 font-mono text-[10px] text-[#8A8880]/50 uppercase tracking-[0.2em]">
          <span>HARSHIT PANDYA</span>
          <span className="text-[#8A8880]/30">/</span>
          <span>BTECH CSE '29</span>
        </div>

        {/* Center: "Hold to Build" Acceleration Touch/Click Target */}
        <button
          type="button"
          onPointerDown={() => {
            isHoldingRef.current = true;
            setIsHolding(true);
          }}
          onPointerUp={() => {
            isHoldingRef.current = false;
            setIsHolding(false);
          }}
          onPointerCancel={() => {
            isHoldingRef.current = false;
            setIsHolding(false);
          }}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border font-mono text-[10px] uppercase tracking-[0.2em] transition-all duration-200 cursor-pointer select-none active:scale-95 ${
            isHolding
              ? 'border-[var(--coral,#F0552D)] text-[var(--coral,#F0552D)] bg-[var(--coral,#F0552D)]/10 shadow-[0_0_16px_rgba(240,85,45,0.25)]'
              : 'border-[#8A8880]/30 text-[#8A8880] hover:border-[#8A8880]/60 hover:text-[#E6E4DE]'
          }`}
          aria-label="Hold to accelerate build animation"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 ${
              isHolding ? 'bg-[var(--coral,#F0552D)] animate-ping' : 'bg-[#8A8880]/60'
            }`}
          />
          <span>{isHolding ? 'BUILDING 2.0x' : 'HOLD TO BUILD [SPACE]'}</span>
        </button>

        {/* Right: Skip Button (Esc / Enter) */}
        <button
          type="button"
          onClick={triggerReveal}
          className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8880] hover:text-[#E6E4DE] px-3 py-1.5 rounded border border-[#8A8880]/20 hover:border-[#8A8880]/50 transition-colors duration-200 cursor-pointer"
          aria-label="Skip introduction animation"
        >
          SKIP [ESC] ↵
        </button>
      </div>
    </div>
  );
};

export default React.memo(WireframeLoader);
