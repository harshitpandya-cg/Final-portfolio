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

      {/* Pure Logo Mark: No square background box or outer square border */}
      {!hasError ? (
        <img
          src={baseSrc}
          srcSet={srcSet}
          sizes={`${size}px`}
          width={size}
          height={size}
          decoding="async"
          alt={alt}
          onError={() => setHasError(true)}
          className="relative z-10 w-full h-full object-contain block drop-shadow-sm"
        />
      ) : (
        /* Graceful Fallback Tile with letters "HP" */
        <div
          className="w-full h-full flex items-center justify-center font-mono font-bold text-[#E6E4DE] bg-[#0D0C0B] rounded-lg border border-[rgba(240,85,45,0.28)]"
          style={{
            fontSize: `${Math.max(10, Math.round(size * 0.38))}px`,
          }}
        >
          <span className="text-[#F0552D] tracking-tighter">H</span>
          <span className="text-[#E6E4DE] tracking-tighter">P</span>
        </div>
      )}
    </div>
  );
};

export default React.memo(Logo);
