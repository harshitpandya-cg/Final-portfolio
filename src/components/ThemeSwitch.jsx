import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  motion,
  useScroll,
  useVelocity,
  useTransform,
  useSpring,
  useMotionValue,
  animate,
} from 'framer-motion';

const ThemeSwitch = () => {
  const [mode, setMode] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-mode') || 'dark';
    }
    return 'dark';
  });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [isTouchDevice, setIsTouchDevice] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(pointer: coarse)').matches;
    }
    return false;
  });

  const [isHidden, setIsHidden] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [flickerActive, setFlickerActive] = useState(false);

  const bulbRef = useRef(null);
  const isDraggingRef = useRef(false);
  const isTransitioningRef = useRef(false);

  // ── 1. Pendulum Scroll Sway with Velocity & Spring Physics ──
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  // Velocity clamped so programmatic Lenis nav-scrolling never causes violent sway (max ±4°)
  const swayAngleRaw = useTransform(
    scrollVelocity,
    [-6000, 0, 6000],
    [4, 0, -4]
  );

  // Spring with overshoot and settle (stiffness 90, damping 9, mass 1)
  const springSway = useSpring(swayAngleRaw, {
    stiffness: 90,
    damping: 9,
    mass: 1,
  });

  // Idle subtle breathing sway (±0.6°, 5s cycle), paused when scrolling or tab hidden
  const idleAngle = useMotionValue(0);

  // Decaying release swing angle on toggle
  const releaseAngle = useMotionValue(0);

  // Knob pull stretch MotionValues
  const dragY = useMotionValue(0);
  const cordScaleY = useTransform(dragY, [0, 32], [1, 1.08]);

  // Combined final rotation angle MotionValue
  const combinedRotate = useTransform(
    [springSway, idleAngle, releaseAngle],
    ([sway, idle, rel]) => {
      if (prefersReducedMotion) return 0;
      if (isTouchDevice) return idle + rel; // Touch devices keep only subtle idle sway
      return sway + idle + rel;
    }
  );

  // 3D Parallax: offset highlights and filament/glow layers in opposite directions based on swing angle
  const highlightParallaxX = useTransform(combinedRotate, (r) => (prefersReducedMotion ? 0 : -r * 1.3));
  const glowParallaxX = useTransform(combinedRotate, (r) => (prefersReducedMotion ? 0 : r * 1.0));

  // Idle Breathing Sway Loop (runs only when velocity is near zero and page is visible)
  useEffect(() => {
    if (prefersReducedMotion) return;

    let animId = null;
    let isTabVisible = !document.hidden;

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible) idleAngle.set(0);
    };

    document.addEventListener('visibilitychange', handleVisibility);

    const step = (time) => {
      if (isTabVisible && !window.__isThemeTransitioning) {
        const vel = scrollVelocity ? Math.abs(scrollVelocity.get()) : 0;
        if (vel < 15 && !isDraggingRef.current) {
          // 5s sinusoidal breathing cycle
          const angle = Math.sin(time * 0.00125) * 0.6;
          idleAngle.set(angle);
        } else {
          idleAngle.set(0);
        }
      }
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [idleAngle, prefersReducedMotion, scrollVelocity]);

  // Media query listeners for reduced motion & touch
  useEffect(() => {
    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touchMql = window.matchMedia('(pointer: coarse)');

    const handleMotion = (e) => setPrefersReducedMotion(e.matches);
    const handleTouch = (e) => setIsTouchDevice(e.matches);

    motionMql.addEventListener('change', handleMotion);
    touchMql.addEventListener('change', handleTouch);

    return () => {
      motionMql.removeEventListener('change', handleMotion);
      touchMql.removeEventListener('change', handleTouch);
    };
  }, []);

  // Synchronize state with document attribute if changed externally
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const current = document.documentElement.getAttribute('data-mode') || 'dark';
      setMode(current);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => observer.disconnect();
  }, []);

  // Hide while case study modal or fullscreen menu is open
  useEffect(() => {
    const checkVisibility = () => {
      const modalOpen =
        Boolean(window.__isModalOpen) ||
        Boolean(document.body.dataset.modalOpen) ||
        document.body.style.overflow === 'hidden';
      setIsHidden(modalOpen);
    };

    const interval = setInterval(checkVisibility, 200);
    window.addEventListener('modalStateChange', checkVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener('modalStateChange', checkVisibility);
    };
  }, []);

  // ── 2. Decaying Pendulum Swing on Release / Toggle ──
  const triggerReleaseSwing = useCallback(
    (toMode) => {
      if (prefersReducedMotion) return;

      const initialSwing = toMode === 'light' ? 5.5 : -5.5;
      releaseAngle.set(initialSwing);

      // Decaying spring swing back to 0 (smooth, realistic hanging pendulum)
      animate(releaseAngle, 0, {
        type: 'spring',
        stiffness: 95,
        damping: 7.5,
        mass: 0.75,
      });

      // Tactile physical cord tug feedback
      animate(dragY, [0, 14, -3, 0], {
        duration: 0.35,
        times: [0, 0.35, 0.7, 1],
        ease: 'easeOut',
      });

      // Soft flicker when turning on (Light mode)
      if (toMode === 'light') {
        setFlickerActive(true);
        setTimeout(() => setFlickerActive(false), 200);
      }
    },
    [prefersReducedMotion, releaseAngle, dragY]
  );

  // ── 3. Smooth Instant Circular View Transition ──
  const toggleTheme = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    const nextMode = mode === 'dark' ? 'light' : 'dark';

    // 1. Immediately trigger the realistic physical swing & cord tug for instant responsiveness!
    triggerReleaseSwing(nextMode);

    // Pause infinite background loops during transition
    window.__isThemeTransitioning = true;
    document.documentElement.setAttribute('data-vt', 'true');

    const finishTransition = () => {
      window.__isThemeTransitioning = false;
      document.documentElement.removeAttribute('data-vt');
      isTransitioningRef.current = false;

      try {
        localStorage.setItem('theme-mode', nextMode);
      } catch {
        // Ignore localStorage restrictions
      }
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', nextMode === 'light' ? '#F3F1EC' : '#0B0B08');
      }
    };

    // 2. View Transitions API: Swift, smooth 420ms circular reveal
    if (
      !prefersReducedMotion &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function'
    ) {
      const rect = bulbRef.current?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 100;
      const y = rect ? rect.top + rect.height / 2 : 75;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => {
        setMode(nextMode);
        document.documentElement.setAttribute('data-mode', nextMode);
      });

      transition.ready
        .then(() => {
          const anim = document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
                `circle(${endRadius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
              ],
            },
            {
              duration: 420,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );

          anim.onfinish = () => {
            finishTransition();
          };
        })
        .catch(() => {
          finishTransition();
        });
    } else {
      setMode(nextMode);
      document.documentElement.setAttribute('data-mode', nextMode);
      setTimeout(() => {
        finishTransition();
      }, 200);
    }
  }, [mode, prefersReducedMotion, triggerReleaseSwing]);

  const isLight = mode === 'light';

  return (
    <aside
      aria-label="Theme switcher"
      style={{
        position: 'fixed',
        top: 0,
        right: 'clamp(72px, 8vw, 120px)',
        zIndex: 350,
        pointerEvents: 'none', // Cord area does not block page clicks
      }}
      className={`transition-opacity duration-300 ${
        isHidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center">
        {/* Top Anchor Rosette Mount on Screen Edge */}
        <div
          className="w-4 h-2 rounded-b shadow-sm pointer-events-none border-b border-black/20"
          style={{
            background: 'linear-gradient(180deg, #5C5A54 0%, #383632 100%)',
          }}
        />

        {/* ── Pendulum Rotating Pendant (Rotates around Top Anchor) ── */}
        <motion.div
          style={{
            rotate: combinedRotate,
            transformOrigin: 'top center',
            willChange: 'transform',
          }}
          className="flex flex-col items-center pointer-events-none"
        >
          {/* Upper Twisted Fabric Cord (Stretches on Drag scaleY) */}
          <motion.div
            style={{
              scaleY: cordScaleY,
              transformOrigin: 'top center',
              backgroundImage:
                'repeating-linear-gradient(135deg, #7A7870 0px, #7A7870 2px, #3D3B36 2px, #3D3B36 4.5px)',
            }}
            className="w-[2px] h-8 sm:h-10 shadow-sm pointer-events-none rounded-full"
          />

          {/* Draggable Knob Handle & Bulb Assembly */}
          <motion.div
            style={{ y: dragY }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 28 }}
            dragElastic={0.35}
            onDragStart={() => {
              isDraggingRef.current = true;
              setIsPulling(true);
            }}
            onDragEnd={(e, info) => {
              setIsPulling(false);
              animate(dragY, 0, {
                type: 'spring',
                stiffness: 260,
                damping: 16,
              });

              setTimeout(() => {
                isDraggingRef.current = false;
              }, 60);

              if (info.offset.y > 14) {
                toggleTheme();
              }
            }}
            className="flex flex-col items-center cursor-grab active:cursor-grabbing focus-visible:outline-none pointer-events-auto"
          >
            {/* Grab Bead / Switch Handle (Min 44x44 Accessible Hit Area) */}
            <button
              type="button"
              role="switch"
              aria-checked={isLight}
              aria-label={`Toggle theme (currently ${mode}). Drag cord down or click to switch.`}
              onClick={() => {
                if (!isDraggingRef.current) toggleTheme();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleTheme();
                }
              }}
              className="group relative flex flex-col items-center cursor-pointer focus:outline-none select-none bg-transparent border-0 p-0 pointer-events-auto min-w-[44px] min-h-[44px] justify-center"
            >
              {/* Beveled, 3D Shaded Metal Pull-Bead */}
              <div
                className={`relative w-3.5 h-4.5 rounded-[50%_50%_45%_45%] shadow-md border border-black/30 transition-transform duration-200 overflow-hidden ${
                  isPulling ? 'scale-110 shadow-lg' : 'group-hover:scale-105'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 35% 28%, #FF8D70 0%, #F0552D 48%, #8E250A 100%)',
                  boxShadow:
                    '0 2px 5px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.6), inset 0 -1px 2px rgba(0,0,0,0.5)',
                }}
              >
                {/* Specular Highlight Dot */}
                <div className="absolute top-1 left-1 w-1.5 h-1 rounded-full bg-white/75 blur-[0.3px]" />
                {/* Thin Center Bead Ridge */}
                <div className="absolute top-1/2 left-0 right-0 h-[0.5px] bg-black/25" />
              </div>

              {/* Lower Twisted Fabric Cord to Socket */}
              <div
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(135deg, #7A7870 0px, #7A7870 2px, #3D3B36 2px, #3D3B36 4.5px)',
                }}
                className="w-[2px] h-5 sm:h-7 shadow-sm my-0.5 rounded-full"
              />

              {/* 3D Realistic Bulb Assembly Container */}
              <div
                ref={bulbRef}
                className="relative flex items-center justify-center pointer-events-auto mt-0.5"
              >
                {/* Ambient Soft Radial Flare (Pure CSS Gradient, No Heavy Filter) */}
                <motion.div
                  style={{ x: glowParallaxX }}
                  className={`absolute w-24 h-24 rounded-full pointer-events-none transition-opacity duration-300 ease-out ${
                    isLight && !flickerActive ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                >
                  <div
                    className="w-full h-full rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 58%, rgba(255,232,184,0.65) 0%, rgba(255,183,94,0.3) 38%, rgba(240,85,45,0.1) 62%, transparent 75%)',
                    }}
                  />
                </motion.div>

                {/* Layered 3D SVG Bulb with Threaded Cap, Pear Glass & Specular Parallax */}
                <svg
                  width="30"
                  height="42"
                  viewBox="0 0 36 50"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className={`relative z-10 transition-transform duration-200 group-hover:scale-105 ${
                    flickerActive ? 'opacity-40' : 'opacity-100'
                  }`}
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    {/* Metallic Threaded Screw Cap Gradient */}
                    <linearGradient id="capShading" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#4A4742" />
                      <stop offset="28%" stopColor="#8A8780" />
                      <stop offset="48%" stopColor="#DEDBD5" />
                      <stop offset="72%" stopColor="#7E7B74" />
                      <stop offset="100%" stopColor="#302E2A" />
                    </linearGradient>

                    {/* Brass Collar Gradient */}
                    <linearGradient id="brassCollar" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6E5014" />
                      <stop offset="30%" stopColor="#B3892B" />
                      <stop offset="50%" stopColor="#F5D77F" />
                      <stop offset="75%" stopColor="#9C7520" />
                      <stop offset="100%" stopColor="#4A3408" />
                    </linearGradient>

                    {/* Glass Body Radial Gradient (ON / OFF) */}
                    <radialGradient id="glassBodyOn" cx="50%" cy="60%" r="55%">
                      <stop offset="0%" stopColor="#FFF9EB" stopOpacity="0.8" />
                      <stop offset="45%" stopColor="#FFE0A3" stopOpacity="0.45" />
                      <stop offset="85%" stopColor="#FFC27A" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#FFA050" stopOpacity="0.4" />
                    </radialGradient>

                    <radialGradient id="glassBodyOff" cx="50%" cy="58%" r="55%">
                      <stop offset="0%" stopColor="#32302B" stopOpacity="0.65" />
                      <stop offset="55%" stopColor="#1C1B18" stopOpacity="0.75" />
                      <stop offset="90%" stopColor="#12110F" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#4A4740" stopOpacity="0.5" />
                    </radialGradient>

                    {/* Specular Streak Linear Gradient */}
                    <linearGradient id="specStreak" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                      <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* 1. Cylindrical Socket Cup (Where Cord Enters) */}
                  <rect x="13.5" y="0" width="9" height="3.5" rx="0.8" fill="url(#capShading)" />
                  <ellipse cx="18" cy="0.8" rx="4.5" ry="0.8" fill="#2B2925" />

                  {/* 2. Metallic Threaded Screw Cap (3 Ridges with Highlights & Shadow Grooves) */}
                  {/* Ridge 1 */}
                  <rect x="12" y="3.5" width="12" height="2.2" rx="0.6" fill="url(#capShading)" />
                  <line x1="12" y1="5.7" x2="24" y2="5.7" stroke="#262420" strokeWidth="0.6" />
                  {/* Ridge 2 */}
                  <rect x="12.5" y="5.8" width="11" height="2.2" rx="0.6" fill="url(#capShading)" />
                  <line x1="12.5" y1="8" x2="23.5" y2="8" stroke="#262420" strokeWidth="0.6" />
                  {/* Ridge 3 */}
                  <rect x="13" y="8.1" width="10" height="2.2" rx="0.6" fill="url(#capShading)" />
                  <line x1="13" y1="10.3" x2="23" y2="10.3" stroke="#262420" strokeWidth="0.6" />

                  {/* 3. Brass Collar Transition Ring */}
                  <path d="M 13.5 10.4 L 22.5 10.4 L 21.8 12.8 L 14.2 12.8 Z" fill="url(#brassCollar)" />
                  <ellipse cx="18" cy="12.8" rx="3.8" ry="0.7" fill="#3D2B06" />

                  {/* 4. Realistic Pear Glass Envelope (Back & Volume Fill) */}
                  <path
                    d="M 14.2 12.8 C 14.2 17.5, 6 22, 6 31 C 6 38.8, 11.4 45, 18 45 C 24.6 45, 30 38.8, 30 31 C 30 22, 21.8 17.5, 21.8 12.8 Z"
                    fill={isLight ? 'url(#glassBodyOn)' : 'url(#glassBodyOff)'}
                    stroke={isLight ? '#FFE2A8' : '#5E5C56'}
                    strokeWidth="0.85"
                    className="transition-colors duration-300"
                  />

                  {/* 5. Internal Filament Assembly & Stem (With Glow Parallax) */}
                  <motion.g style={{ x: glowParallaxX }}>
                    {/* Glass Mount Stem at Base */}
                    <path
                      d="M 16.5 13 L 16.5 21.5 Q 18 22.5 19.5 21.5 L 19.5 13 Z"
                      fill={isLight ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.12)'}
                      stroke={isLight ? 'rgba(255,255,255,0.6)' : 'rgba(150,150,150,0.2)'}
                      strokeWidth="0.5"
                    />

                    {/* Support Lead Wires */}
                    <line
                      x1="16.8"
                      y1="21.5"
                      x2="15.2"
                      y2="28"
                      stroke={isLight ? '#FFB75E' : '#4A4843'}
                      strokeWidth="0.7"
                    />
                    <line
                      x1="19.2"
                      y1="21.5"
                      x2="20.8"
                      y2="28"
                      stroke={isLight ? '#FFB75E' : '#4A4843'}
                      strokeWidth="0.7"
                    />

                    {/* Central Tungsten Filament Coil */}
                    <path
                      d="M 15.2 28 C 15.2 24, 16.8 23, 18 23 C 19.2 23, 20.8 24, 20.8 28"
                      stroke={isLight ? (flickerActive ? '#FFB75E' : '#FFE8B8') : '#3D3B36'}
                      strokeWidth={isLight ? '1.3' : '1.0'}
                      strokeLinecap="round"
                      fill="none"
                      className="transition-colors duration-200"
                    />

                    {/* Active Filament Core Spark (Light Mode) */}
                    {isLight && !flickerActive && (
                      <ellipse
                        cx="18"
                        cy="24"
                        rx="2.2"
                        ry="1.4"
                        fill="#FFFFFF"
                        opacity="0.9"
                      />
                    )}
                  </motion.g>

                  {/* 6. Front 3D Glass Highlights (With Inverse Parallax for Spherical Depth) */}
                  <motion.g style={{ x: highlightParallaxX }}>
                    {/* Curved Specular Streak on Upper-Left Glass */}
                    <path
                      d="M 8.8 29.5 C 8 25.5, 10.2 20.5, 13.8 17"
                      stroke="url(#specStreak)"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      fill="none"
                    />

                    {/* Lower Left Subtle Edge Reflection */}
                    <path
                      d="M 10 36 C 11.5 39.5, 14.5 42.5, 18 43"
                      stroke="rgba(255,255,255,0.25)"
                      strokeWidth="0.7"
                      strokeLinecap="round"
                      fill="none"
                    />

                    {/* 4-Pane Studio Window Reflection on Front-Right Glass */}
                    <g
                      transform="translate(21.2, 25.5) rotate(5)"
                      opacity={isLight ? '0.5' : '0.28'}
                    >
                      <rect x="0" y="0" width="2.4" height="2.4" rx="0.4" fill="#FFFFFF" />
                      <rect x="3" y="0" width="2.4" height="2.4" rx="0.4" fill="#FFFFFF" />
                      <rect x="0" y="3" width="2.4" height="2.4" rx="0.4" fill="#FFFFFF" />
                      <rect x="3" y="3" width="2.4" height="2.4" rx="0.4" fill="#FFFFFF" />
                    </g>
                  </motion.g>
                </svg>
              </div>

              {/* Accessible Hover / Focus Tooltip */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded bg-[#0B0B08] text-[#E6E4DE] dark:bg-[#E6E4DE] dark:text-[#0B0B08] font-mono text-[9px] uppercase tracking-wider shadow-lg opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-events-none transition-opacity duration-200 border border-[#8A8880]/30 z-50">
                {isLight ? 'Pull for dark mode' : 'Pull for light mode'}
              </div>
            </button>
          </motion.div>
        </motion.div>
      </div>
    </aside>
  );
};

export default React.memo(ThemeSwitch);
