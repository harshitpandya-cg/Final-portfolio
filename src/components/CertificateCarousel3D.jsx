import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

const wrapOffset = (idx, pos, total) => {
  const half = total / 2;
  return ((((idx - pos) % total) + total + half) % total) - half;
};

const CarouselCard = ({
  cert,
  idx,
  total,
  smoothPosition,
  spacing,
  depth,
  tilt,
  isActive,
  onSelect,
  onOpenLightbox,
  didDragRef,
}) => {
  const d = useTransform(smoothPosition, (pos) => wrapOffset(idx, pos, total));
  const x = useTransform(d, (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.85) * spacing);
  const z = useTransform(d, (v) => -Math.abs(v) * depth);
  const rotateY = useTransform(d, (v) => Math.max(-1, Math.min(1, -v)) * tilt);
  const scale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 2) * 0.1);
  const zIndex = useTransform(d, (v) => Math.round(100 - Math.abs(v) * 10));
  const opacity = useTransform(d, (v) => {
    const abs = Math.abs(v);
    if (abs <= 2) return 1;
    if (abs >= 3) return 0;
    return 1 - (abs - 2);
  });
  const dimOpacity = useTransform(d, (v) => Math.min(Math.abs(v), 1) * 0.35);

  return (
    <motion.div
      role="group"
      aria-roledescription="slide"
      aria-label={`${cert.title} (${idx + 1} of ${total})`}
      aria-current={isActive ? 'true' : undefined}
      onClick={() => {
        if (didDragRef.current) return;
        if (isActive) {
          onOpenLightbox(idx);
        } else {
          onSelect(idx);
        }
      }}
      style={{
        x,
        z,
        rotateY,
        scale,
        zIndex,
        opacity,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
        willChange: 'transform',
        contain: 'layout style',
      }}
      className={`absolute w-[340px] md:w-[440px] bg-gradient-to-b from-[#1A1A15] to-[#12120E] p-3.5 rounded-sm ring-1 ring-inset ring-white/10 transition-[border-color] duration-300 ease-out cursor-pointer ${
        isActive
          ? 'border border-[#F0552D]/60 hover:border-[#F0552D]'
          : 'border border-[#8A8880]/20 hover:border-[#F0552D]/60'
      }`}
    >
      {/* Side-card dim overlay driven continuously by |d| */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: dimOpacity }}
        className="pointer-events-none absolute inset-0 bg-[#0B0B08] z-10 rounded-sm"
      />

      <div className="relative aspect-[4/3] w-full bg-[#0B0B08] border border-white/5 overflow-hidden flex items-center justify-center">
        <img
          src={cert.image}
          alt={cert.title}
          width={880}
          height={660}
          className="w-full h-full object-contain pointer-events-none"
          draggable={false}
          decoding="async"
          loading={idx <= 2 ? 'eager' : 'lazy'}
        />
        {isActive && (
          <div className="absolute top-2.5 right-2.5 bg-[#0B0B08]/80 border border-[#8A8880]/30 p-1.5 text-[#E6E4DE] opacity-80 hover:opacity-100 transition-opacity z-20">
            <Maximize2 size={13} />
          </div>
        )}
      </div>

      <div className="pt-3 flex items-center justify-between gap-3 relative z-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#8A8880]">
            <span className={isActive ? 'text-[#F0552D] font-bold' : ''}>{cert.index}</span>
            <span>·</span>
            <span>{cert.year}</span>
          </div>
          <h4 className="font-sans text-sm md:text-base font-semibold text-[#E6E4DE] truncate mt-0.5">
            {cert.title}
          </h4>
          <p className="font-mono text-[11px] text-[#8A8880] truncate">{cert.organization}</p>
        </div>
      </div>
    </motion.div>
  );
};

const CertificateCarousel3D = ({
  certificates,
  onOpenLightbox,
  isMobile = false,
  prefersReduced = false,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef(null);
  const didDragRef = useRef(false);
  const dragStartPosRef = useRef(0);
  const wheelLockRef = useRef(false);
  const total = certificates.length;

  const rawPosition = useMotionValue(0);
  const smoothPosition = useSpring(rawPosition, {
    stiffness: 120,
    damping: 20,
    mass: 1,
    restDelta: 0.001,
  });

  // Pre-decode active certificate and its two neighbors
  useEffect(() => {
    const indices = [
      activeIndex,
      (activeIndex + 1) % total,
      (activeIndex - 1 + total) % total,
    ];
    indices.forEach((i) => {
      const src = certificates[i]?.image;
      if (!src) return;
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, [activeIndex, certificates, total]);

  const stepTo = useCallback(
    (targetVirtualPos) => {
      rawPosition.set(targetVirtualPos);
      const normalized = ((Math.round(targetVirtualPos) % total) + total) % total;
      setActiveIndex(normalized);
    },
    [rawPosition, total]
  );

  const goToShortest = useCallback(
    (targetIdx) => {
      const current = rawPosition.get();
      const currentMod = ((Math.round(current) % total) + total) % total;
      const diff = wrapOffset(targetIdx, currentMod, total);
      stepTo(Math.round(current) + diff);
    },
    [rawPosition, stepTo, total]
  );

  const handlePrev = useCallback(() => {
    stepTo(Math.round(rawPosition.get()) - 1);
  }, [rawPosition, stepTo]);

  const handleNext = useCallback(() => {
    stepTo(Math.round(rawPosition.get()) + 1);
  }, [rawPosition, stepTo]);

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

  const handlePanStart = () => {
    didDragRef.current = false;
    dragStartPosRef.current = rawPosition.get();
  };

  const handlePan = (_, info) => {
    if (Math.abs(info.offset.x) > 6) {
      didDragRef.current = true;
    }
    const cardWidth = isMobile ? 280 : 374;
    rawPosition.set(dragStartPosRef.current - info.offset.x / cardWidth);
  };

  const handlePanEnd = (_, info) => {
    const projected = rawPosition.get() - info.velocity.x / 1200;
    const base = Math.round(dragStartPosRef.current);
    const clampedDelta = Math.max(-2, Math.min(2, Math.round(projected - base)));
    stepTo(base + clampedDelta);
    setTimeout(() => {
      didDragRef.current = false;
    }, 50);
  };

  const handleWheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    e.preventDefault();
    if (wheelLockRef.current) return;
    wheelLockRef.current = true;
    if (e.deltaX > 0) handleNext();
    else handlePrev();
    setTimeout(() => {
      wheelLockRef.current = false;
    }, 320);
  };

  const activeCert = certificates[activeIndex];

  if (prefersReduced) {
    return (
      <div className="space-y-6">
        <div className="sr-only" aria-live="polite">
          {`Certificate ${activeIndex + 1} of ${total}: ${activeCert.title}`}
        </div>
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

  const spacing = isMobile ? 210 : 280;
  const depth = isMobile ? 90 : 135;
  const tilt = isMobile ? 22 : 28;

  return (
    <div className="select-none">
      <div className="sr-only" aria-live="polite">
        {`Certificate ${activeIndex + 1} of ${total}: ${activeCert.title}`}
      </div>

      {/* 3D Coverflow Stage */}
      <motion.div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Certificates 3D Carousel"
        onKeyDown={handleKeyDown}
        onPanStart={handlePanStart}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        onWheel={handleWheel}
        className="relative h-[400px] md:h-[480px] w-full flex items-center justify-center overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0552D] cursor-grab active:cursor-grabbing"
        style={{
          perspective: isMobile ? '900px' : '1400px',
          transformStyle: 'preserve-3d',
          touchAction: 'pan-y',
        }}
      >
        {certificates.map((cert, idx) => (
          <CarouselCard
            key={cert.id}
            cert={cert}
            idx={idx}
            total={total}
            smoothPosition={smoothPosition}
            spacing={spacing}
            depth={depth}
            tilt={tilt}
            isActive={idx === activeIndex}
            onSelect={goToShortest}
            onOpenLightbox={onOpenLightbox}
            didDragRef={didDragRef}
          />
        ))}
      </motion.div>

      {/* Editorial Footer Bar */}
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

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous certificate"
            className="p-2 border border-[#8A8880]/25 text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next certificate"
            className="p-2 border border-[#8A8880]/25 text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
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
