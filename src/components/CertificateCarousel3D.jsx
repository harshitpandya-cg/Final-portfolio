import React, { useState, useCallback, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

const CertificateCarousel3D = ({
  certificates,
  onOpenLightbox,
  isMobile = false,
  prefersReduced = false,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const stageRef = useRef(null);
  const total = certificates.length;

  // Subtle mouse tilt for active card on desktop
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 200,
    damping: 24,
  });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 200,
    damping: 24,
  });

  const goTo = useCallback(
    (nextIdx) => {
      const normalized = ((nextIdx % total) + total) % total;
      if (normalized === activeIndex) return;
      setActiveIndex(normalized);
    },
    [activeIndex, total]
  );

  const handlePrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);
  const handleNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (document.activeElement === stageRef.current) {
        e.preventDefault();
        onOpenLightbox(activeIndex);
      }
    }
  };

  const handlePan = (_, info) => {
    if (isMobile || prefersReduced) return;
    setDragOffset(Math.max(-140, Math.min(140, info.offset.x * 0.45)));
  };

  const handlePanEnd = (_, info) => {
    setDragOffset(0);
    const threshold = 40;
    if (info.offset.x < -threshold || info.velocity.x < -300) {
      handleNext();
    } else if (info.offset.x > threshold || info.velocity.x > 300) {
      handlePrev();
    }
  };

  const handleMouseMove = (e) => {
    if (isMobile || prefersReduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Compute shortest circular offset in [-floor(total/2), floor(total/2)]
  const getOffset = (idx) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  // Reduced motion: static accessible grid/row
  if (prefersReduced) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert, idx) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => onOpenLightbox(idx)}
              className="group text-left bg-[#141410] border border-[#8A8880]/20 hover:border-[#F0552D]/60 p-4 transition-colors focus:outline-none focus:ring-2 focus:ring-[#F0552D]"
            >
              <div className="aspect-[4/3] w-full bg-[#0B0B08] overflow-hidden mb-3 flex items-center justify-center">
                <img
                  src={cert.image}
                  alt={cert.title}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#8A8880] mb-1">
                <span>{cert.index}</span>
                <span>{cert.year}</span>
              </div>
              <h4 className="font-sans text-sm font-semibold text-[#E6E4DE] group-hover:text-[#F0552D] transition-colors">
                {cert.title}
              </h4>
              <p className="font-mono text-[11px] text-[#8A8880] mt-0.5">{cert.organization}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Mobile lightweight swipeable carousel
  if (isMobile) {
    const activeCert = certificates[activeIndex];
    return (
      <div className="select-none">
        <motion.div
          onPanEnd={handlePanEnd}
          className="relative overflow-hidden touch-pan-y"
        >
          <motion.div
            key={activeCert.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            onClick={() => onOpenLightbox(activeIndex)}
            className="bg-[#141410] border border-[#F0552D]/50 p-3.5 cursor-pointer"
          >
            <div className="aspect-[4/3] w-full bg-[#0B0B08] overflow-hidden flex items-center justify-center mb-3">
              <img
                src={activeCert.image}
                alt={activeCert.title}
                className="w-full h-full object-contain"
                draggable={false}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-[#8A8880] mb-1">
              <span className="text-[#F0552D] font-bold">{activeCert.index}</span>
              <span>{activeCert.year}</span>
            </div>
            <h4 className="font-sans text-base font-semibold text-[#E6E4DE]">
              {activeCert.title}
            </h4>
            <p className="font-mono text-xs text-[#8A8880] mt-0.5">{activeCert.organization}</p>
          </motion.div>
        </motion.div>

        {/* Mobile Controls */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#8A8880]/15">
          <span className="font-mono text-xs text-[#8A8880]">
            <span className="text-[#F0552D] font-bold">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>{' '}
            / {String(total).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous certificate"
              className="p-2 border border-[#8A8880]/25 text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next certificate"
              className="p-2 border border-[#8A8880]/25 text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop 3D Perspective Carousel
  const activeCert = certificates[activeIndex];

  return (
    <div className="select-none">
      {/* 3D Stage */}
      <motion.div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Certificates 3D Carousel"
        onKeyDown={handleKeyDown}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative h-[430px] md:h-[480px] w-full flex items-center justify-center overflow-hidden focus:outline-none cursor-grab active:cursor-grabbing"
        style={{
          perspective: '1400px',
          transformStyle: 'preserve-3d',
        }}
      >
        {certificates.map((cert, idx) => {
          const offset = getOffset(idx);
          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;
          const isVisible = absOffset <= 2;

          if (!isVisible) return null;

          // Drum 3D transforms with live drag offset
          const translateX = offset * 280 + dragOffset;
          const translateZ = isCenter ? 40 : absOffset === 1 ? -130 : -270;
          const rotateY =
            (isCenter ? 0 : offset < 0 ? 28 + (absOffset - 1) * 14 : -(28 + (absOffset - 1) * 14)) +
            dragOffset * 0.06;
          const scale = isCenter ? 1 : absOffset === 1 ? 0.8 : 0.62;
          const opacity = isCenter ? 1 : absOffset === 1 ? 0.72 : 0.35;
          const zIndex = 30 - absOffset * 10;

          return (
            <motion.div
              key={cert.id}
              onClick={() => {
                if (isCenter) {
                  onOpenLightbox(idx);
                } else {
                  goTo(idx);
                }
              }}
              initial={false}
              animate={{
                x: translateX,
                z: translateZ,
                rotateY,
                scale,
                opacity,
              }}
              whileHover={{
                scale: isCenter ? 1.025 : scale + 0.04,
                y: -6,
                transition: { type: 'spring', stiffness: 320, damping: 24 },
              }}
              transition={{
                type: 'spring',
                stiffness: dragOffset !== 0 ? 450 : 240,
                damping: dragOffset !== 0 ? 36 : 26,
                mass: 0.85,
              }}
              style={{
                zIndex,
                transformStyle: 'preserve-3d',
                rotateX: isCenter ? tiltX : 0,
                // Combine subtle mouse tilt on center card
              }}
              className={`absolute w-[340px] md:w-[440px] bg-gradient-to-b from-[#1A1A15] to-[#12120E] p-3.5 rounded-sm ring-1 ring-inset ring-white/10 transition-[border-color,box-shadow] duration-300 ease-out ${
                isCenter
                  ? 'border border-[#F0552D]/55 hover:border-[#F0552D] shadow-[0_30px_70px_rgba(0,0,0,0.8)] hover:shadow-[0_34px_80px_rgba(240,85,45,0.14)] cursor-pointer'
                  : 'border border-[#8A8880]/20 hover:border-[#F0552D]/60 shadow-[0_18px_40px_rgba(0,0,0,0.55)] cursor-pointer'
              }`}
            >
              <div className="relative aspect-[4/3] w-full bg-[#0B0B08] border border-white/5 overflow-hidden flex items-center justify-center">
                <img
                  src={cert.image}
                  alt={cert.title}
                  className="w-full h-full object-contain pointer-events-none"
                  draggable={false}
                  loading="lazy"
                />
                {isCenter && (
                  <div className="absolute top-2.5 right-2.5 bg-[#0B0B08]/80 border border-[#8A8880]/30 p-1.5 text-[#E6E4DE] opacity-80 hover:opacity-100 transition-opacity">
                    <Maximize2 size={13} />
                  </div>
                )}
              </div>

              <div className="pt-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#8A8880]">
                    <span className={isCenter ? 'text-[#F0552D] font-bold' : ''}>
                      {cert.index}
                    </span>
                    <span>·</span>
                    <span>{cert.year}</span>
                  </div>
                  <h4 className="font-sans text-sm md:text-base font-semibold text-[#E6E4DE] truncate mt-0.5">
                    {cert.title}
                  </h4>
                  <p className="font-mono text-[11px] text-[#8A8880] truncate">
                    {cert.organization}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Editorial Footer Bar: Index, Hint, Mode & Arrows */}
      <div className="mt-6 pt-4 border-t border-[#8A8880]/20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-[#8A8880]">
            <span className="text-[#F0552D] font-bold">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>{' '}
            / {String(total).padStart(2, '0')}
          </span>
          <span className="hidden md:inline font-mono text-[11px] text-[#8A8880]/75">
            Drag, click side cards, or use ← → keys · Click center to inspect
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Navigation Arrows */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous certificate"
              className="p-2 border border-[#8A8880]/25 text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next certificate"
              className="p-2 border border-[#8A8880]/25 text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Certificate Caption */}
      <p className="mt-3 font-sans text-xs text-[#8A8880] max-w-2xl">
        {activeCert.description}
      </p>
    </div>
  );
};

export default CertificateCarousel3D;
