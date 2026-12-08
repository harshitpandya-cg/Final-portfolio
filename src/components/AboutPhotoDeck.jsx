import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ABOUT_PHOTOS } from '../data/aboutPhotos';

const AboutPhotoDeck = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const deckRef = useRef(null);
  const timerRef = useRef(null);
  const isInView = useInView(deckRef, { amount: 0.2 });
  const prefersReduced = useReducedMotion();
  const total = ABOUT_PHOTOS.length;

  // Desktop-only subtle pointer parallax (±4deg)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4, 4]), {
    stiffness: 160,
    damping: 22,
  });
  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [4, -4]), {
    stiffness: 160,
    damping: 22,
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Preload next photo one step ahead
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % total;
    const img = new Image();
    img.src = ABOUT_PHOTOS[nextIdx].src;
  }, [activeIndex, total]);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!isInView || !isTabVisible) return;
    const intervalMs = prefersReduced ? 5000 : 3000;
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, intervalMs);
  }, [isInView, isTabVisible, prefersReduced, total]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const goTo = useCallback(
    (nextIdx) => {
      const normalized = ((nextIdx % total) + total) % total;
      setActiveIndex(normalized);
      startTimer();
    },
    [total, startTimer]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  const handlePanEnd = (_, info) => {
    const threshold = 35;
    if (info.offset.x < -threshold || info.velocity.x < -280) {
      goTo(activeIndex + 1);
    } else if (info.offset.x > threshold || info.velocity.x > 280) {
      goTo(activeIndex - 1);
    }
  };

  const handlePointerMove = (e) => {
    if (isMobile || prefersReduced || e.pointerType === 'touch' || !deckRef.current) return;
    const rect = deckRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // Determine slot: 0 = center, -1 = left, 1 = right
  const getSlot = (idx) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const activePhoto = ABOUT_PHOTOS[activeIndex];
  const formattedIndex = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <div className="relative mx-auto w-[min(78vw,320px)] md:w-[clamp(260px,26vw,380px)] select-none">
      {/* Polite live region for screen readers */}
      <div className="sr-only" aria-live="polite">
        {`Photo ${activeIndex + 1} of ${total}: ${activePhoto.caption}`}
      </div>

      {/* Coral Corner Crop-Marks */}
      <div className="absolute -top-1.5 -left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#F0552D] z-20 pointer-events-none" />
      <div className="absolute -top-1.5 -right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#F0552D] z-20 pointer-events-none" />
      <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#F0552D] z-20 pointer-events-none" />
      <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#F0552D] z-20 pointer-events-none" />

      {/* Faint Decorative Circles Behind Deck */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="w-[84%] aspect-square rounded-full border border-[#0B0B08]/10" />
        <div className="absolute w-[62%] aspect-square rounded-full border border-[#F0552D]/15" />
      </div>

      {/* Interactive 3-Card Deck */}
      <motion.div
        ref={deckRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photos of Harshit"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPanEnd={handlePanEnd}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          aspectRatio: '1 / 1.1',
          touchAction: 'pan-y',
          perspective: '1000px',
          rotateX: isMobile || prefersReduced ? 0 : tiltX,
          rotateY: isMobile || prefersReduced ? 0 : tiltY,
        }}
        className="relative w-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0552D] rounded-2xl"
      >
        {ABOUT_PHOTOS.map((photo, idx) => {
          const slot = getSlot(idx);
          const isCenter = slot === 0;
          const xOffset = isCenter ? '0%' : slot < 0 ? (isMobile ? '-30%' : '-34%') : isMobile ? '30%' : '34%';
          const yOffset = isCenter ? '0%' : '4%';
          const rotation = isCenter ? 0 : slot < 0 ? (isMobile ? -7 : -9) : isMobile ? 7 : 9;
          const scale = isCenter ? 1 : 0.9;
          const zIndex = isCenter ? 3 : 2;

          return (
            <motion.button
              key={photo.caption}
              type="button"
              onClick={() => {
                if (!isCenter) goTo(idx);
              }}
              aria-label={
                isCenter
                  ? `${photo.caption} (current photo)`
                  : `Show ${photo.caption}`
              }
              aria-hidden={!isCenter}
              tabIndex={isCenter ? -1 : 0}
              data-cursor-label={!isCenter && !isMobile ? 'NEXT' : undefined}
              initial={
                prefersReduced
                  ? { opacity: isCenter ? 1 : 0 }
                  : { x: '0%', y: '0%', rotate: 0, scale: 0.9, opacity: 0 }
              }
              animate={{
                x: xOffset,
                y: yOffset,
                rotate: rotation,
                scale,
                opacity: 1,
              }}
              transition={
                prefersReduced
                  ? { duration: 0.4 }
                  : {
                      type: 'spring',
                      stiffness: 120,
                      damping: 20,
                      delay: idx * 0.09,
                    }
              }
              style={{ zIndex }}
              className={`absolute w-[64%] aspect-[3/4] rounded-[20px] border border-[#0B0B08]/15 overflow-hidden bg-[#0B0B08]/5 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0552D] ${
                isCenter ? 'cursor-default' : 'cursor-pointer min-w-[44px] min-h-[44px]'
              }`}
            >
              {/* Faint inner highlight */}
              <span
                className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/20 z-10"
                aria-hidden="true"
              />

              {/* Full-color 3:4 portrait image */}
              <img
                src={photo.src}
                alt={photo.alt}
                width={640}
                height={853}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                style={{ objectPosition: photo.focus }}
                className="w-full h-full object-cover block select-none pointer-events-none"
              />

              {/* Subtle dark overlay on side cards (max 18%) */}
              {!isCenter && (
                <span
                  className="pointer-events-none absolute inset-0 bg-black/15"
                  aria-hidden="true"
                />
              )}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
};

export default AboutPhotoDeck;
