import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion, useInView, useScroll } from 'framer-motion';

const SectionGap = () => {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { amount: 0.1 });
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Subtle cursor-responsive offset (max ±4px, zero React setState)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 220, damping: 24, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 220, damping: 24, mass: 0.4 });

  const handlePointerMove = (e) => {
    if (prefersReduced || e.pointerType !== 'mouse' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2; // -1 to 1
    const ny = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2;
    rawX.set(nx * 4);
    rawY.set(ny * 4);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
      className="group/gap relative w-full h-14 sm:h-20 lg:h-28 bg-[var(--ink-bg,#0B0B08)] flex items-center justify-center overflow-hidden select-none"
    >
      <div className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex items-center justify-center gap-4 sm:gap-6">
        {/* Left drawing line */}
        <motion.div
          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'right center' }}
          className="flex-1 h-[1px] bg-[#8A8880]/25 transition-colors duration-300 group-hover/gap:bg-[#F0552D]/60"
        />

        {/* Left coral accent tick */}
        <motion.span
          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="w-2 h-[1.5px] bg-[#F0552D]/80 shrink-0"
        />

        {/* Center Animated Orbital Element with Scroll Progress */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          style={prefersReduced ? undefined : { x: springX, y: springY }}
          className="relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center shrink-0"
        >
          {/* Scroll-progress SVG ring */}
          <svg
            viewBox="0 0 32 32"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          >
            <circle
              cx="16"
              cy="16"
              r="14"
              fill="none"
              stroke="rgba(138,136,128,0.35)"
              strokeWidth="1"
            />
            <motion.circle
              cx="16"
              cy="16"
              r="14"
              fill="none"
              stroke="#F0552D"
              strokeWidth="1.25"
              strokeLinecap="round"
              style={{ pathLength: prefersReduced ? 1 : scrollYProgress }}
            />
          </svg>

          {/* Continuously orbiting coral particle (paused when offscreen) */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              !prefersReduced && isInView ? 'animate-[spin_10s_linear_infinite]' : ''
            }`}
          >
            <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#F0552D]" />
          </div>

          {/* Tiny central point */}
          <span className="w-1 h-1 rounded-full bg-[#F0552D]/85 transition-transform duration-300 group-hover/gap:scale-125" />
        </motion.div>

        {/* Right coral accent tick */}
        <motion.span
          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="w-2 h-[1.5px] bg-[#F0552D]/80 shrink-0"
        />

        {/* Right drawing line */}
        <motion.div
          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'left center' }}
          className="flex-1 h-[1px] bg-[#8A8880]/25 transition-colors duration-300 group-hover/gap:bg-[#F0552D]/60"
        />
      </div>
    </div>
  );
};

export default React.memo(SectionGap);
