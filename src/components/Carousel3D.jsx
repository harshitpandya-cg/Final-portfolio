import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useAnimationFrame } from 'framer-motion';

const CircularCard = ({
  index,
  total,
  combinedProgress,
  radius,
  onSelect,
  children,
}) => {
  const stepAngle = 360 / Math.max(1, total);

  const rotateY = useTransform(combinedProgress, (p) => (index - p) * stepAngle);
  const opacity = useTransform(combinedProgress, (p) => {
    const raw = (((index - p) % total) + total) % total;
    const dist = Math.min(raw, total - raw);
    if (dist < 0.5) return 1;
    if (dist < 1.2) return 0.72;
    return 0.45;
  });
  const scale = useTransform(combinedProgress, (p) => {
    const raw = (((index - p) % total) + total) % total;
    const dist = Math.min(raw, total - raw);
    return Math.max(0.82, 1 - dist * 0.12);
  });
  const zIndex = useTransform(combinedProgress, (p) => {
    const raw = (((index - p) % total) + total) % total;
    const dist = Math.min(raw, total - raw);
    return Math.round(20 - dist * 5);
  });

  return (
    <motion.div
      onClick={() => onSelect(index)}
      style={{
        rotateY,
        z: radius,
        scale,
        opacity,
        zIndex,
        transformOrigin: `50% 50% -${radius}px`,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
      }}
      className="absolute inset-0 m-auto w-full max-w-[420px] lg:max-w-[460px] h-fit cursor-grab active:cursor-grabbing"
    >
      {children}
    </motion.div>
  );
};

const Carousel3D = ({
  items,
  renderCard,
  isMobile,
  prefersReduced,
  minHeightClass = 'min-h-[400px] lg:min-h-[430px]',
}) => {
  const stageRef = useRef(null);
  const dragStartX = useRef(0);
  const isDragging = useRef(false);
  const isHovered = useRef(false);
  const [isInView, setIsInView] = useState(false);

  const rotationProgress = useMotionValue(0);
  const smoothProgress = useSpring(rotationProgress, { stiffness: 120, damping: 24, mass: 0.6 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Continuous smooth circular rotation when visible in viewport
  useAnimationFrame((_, delta) => {
    if (prefersReduced || isMobile || !isInView || isDragging.current || isHovered.current) return;
    const speed = 0.00018; // ~1 full card every ~5.5s, silky smooth
    rotationProgress.set(rotationProgress.get() + delta * speed);
  });

  const radius = items.length <= 2 ? 220 : 310;

  const handlePointerDown = (e) => {
    if (prefersReduced || isMobile) return;
    isDragging.current = true;
    dragStartX.current = e.clientX;
  };

  const handlePointerMove = (e) => {
    if (!isDragging.current) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = e.clientX;
    rotationProgress.set(rotationProgress.get() - dx / 220);
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const handleSelect = (idx) => {
    const current = rotationProgress.get();
    const n = items.length;
    const mod = ((current % n) + n) % n;
    let diff = idx - mod;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    rotationProgress.set(current + diff);
  };

  if (prefersReduced || isMobile) {
    return (
      <div className="grid grid-cols-1 gap-6">
        {items.map((item, idx) => (
          <motion.div
            key={idx}
            initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: idx * 0.06 }}
            className="w-full"
          >
            {renderCard(item, idx)}
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => { isHovered.current = true; }}
      onMouseLeave={() => { isHovered.current = false; handlePointerUp(); }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`relative w-full ${minHeightClass} flex items-center justify-center overflow-hidden select-none`}
      style={{ perspective: '1300px' }}
    >
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {items.map((item, idx) => (
          <CircularCard
            key={idx}
            index={idx}
            total={items.length}
            combinedProgress={smoothProgress}
            radius={radius}
            onSelect={handleSelect}
          >
            {renderCard(item, idx)}
          </CircularCard>
        ))}
      </div>
    </div>
  );
};

export default React.memo(Carousel3D);
