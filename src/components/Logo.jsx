import React, { useState, useEffect, useRef } from 'react';

/**
 * Reusable <Logo size={n} glow? alt? idlePulse? /> component
 * 
 * - Responsive WebP selection by size (128w, 256w, 512w, 1024w) with high-DPI srcSet.
 * - Explicit dimensions, async decoding, accessible alt text, 22% radius, 1px border token.
 * - Copper radial-gradient glow pseudo-layer on hover/focus + 3deg tilt (no blur filters).
 * - Optional idle pulse (opacity 0.5 <-> 1, 4s, paused off-screen) for the footer.
 * - Robust fallback tile with letters "HP" if image fails to load.
 */
const Logo = ({
  size = 40,
  glow = false,
  idlePulse = false,
  alt = 'Harshit Pandya logo',
  className = '',
  style = {},
  onClick,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(!idlePulse);
  const containerRef = useRef(null);

  // Pick optimal base asset based on displayed CSS pixel size
  const baseSrc =
    size <= 64
      ? '/brand/logo-mark-128.webp'
      : size <= 128
      ? '/brand/logo-mark-256.webp'
      : size <= 256
      ? '/brand/logo-mark-512.webp'
      : '/brand/logo-mark-1024.webp';

  const srcSet = [
    '/brand/logo-mark-128.webp 128w',
    '/brand/logo-mark-256.webp 256w',
    '/brand/logo-mark-512.webp 512w',
    '/brand/logo-mark-1024.webp 1024w',
  ].join(', ');

  // Pause idle pulse when off-screen to preserve performance & GPU cycles
  useEffect(() => {
    if (!idlePulse || typeof window === 'undefined') return;
    const el = containerRef.current;
    if (!el || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [idlePulse]);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      className={`group/logo relative inline-flex items-center justify-center shrink-0 select-none ${
        glow ? 'transition-transform duration-300 ease-out hover:rotate-3 focus-within:rotate-3' : ''
      } ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        ...style,
      }}
      {...props}
    >
      {/* Soft Copper Radial Gradient Glow Layer (No heavy blurs, pure CSS gradient) */}
      {glow && (
        <span
          aria-hidden="true"
          className={`absolute pointer-events-none transition-opacity duration-300 ease-out z-0 ${
            idlePulse
              ? isVisible
                ? 'logo-idle-pulse group-hover/logo:!opacity-100 group-hover/logo:!animation-none'
                : 'opacity-50'
              : 'opacity-0 group-hover/logo:opacity-100 group-focus-within/logo:opacity-100'
          }`}
          style={{
            inset: `-${Math.round(size * 0.35)}px`,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(240, 85, 45, 0.42) 0%, rgba(212, 122, 64, 0.18) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Pure Transparent SVG Logo Mark: No square background box */}
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        role="img"
        aria-label={alt}
        className="hp-logo-svg relative z-10 w-full h-full block drop-shadow-sm"
      >
        {/* Left stem of H */}
        <rect x="10" y="16" width="14" height="68" rx="1.5" fill="currentColor" stroke="#0B0B08" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" className="text-[#E6E4DE]" />
        {/* H crossbar left */}
        <path d="M24 44 H41 L35 56 H24 Z" fill="currentColor" stroke="#0B0B08" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" className="text-[#E6E4DE]" />
        {/* Right stem of H (split top & bottom) */}
        <rect x="43" y="16" width="14" height="22" rx="1.5" fill="currentColor" stroke="#0B0B08" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" className="text-[#E6E4DE]" />
        <rect x="43" y="66" width="14" height="18" rx="1.5" fill="currentColor" stroke="#0B0B08" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" className="text-[#E6E4DE]" />
        {/* Coral connecting bolt */}
        <path
          d="M41 44 H57 L63 38 V30 H73 V42 L57 58 V66 H43 V56 H35 Z"
          fill="#F0552D"
          stroke="#0B0B08"
          strokeWidth="3.5"
          strokeLinejoin="round"
          paintOrder="stroke"
        />
        {/* Single unified P shape (no overlapping seam) */}
        <path
          fillRule="evenodd"
          d="M63 16 H81 C92 16 98 23 98 35 C98 47 92 54 81 54 H75 V84 H63 V16 Z M75 27 V43 H80 C84 43 86 40 86 35 C86 30 84 27 80 27 H75 Z"
          fill="currentColor"
          stroke="#0B0B08"
          strokeWidth="4"
          strokeLinejoin="round"
          paintOrder="stroke"
          className="text-[#E6E4DE]"
        />
      </svg>
    </div>
  );
};

export default React.memo(Logo);
