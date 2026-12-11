import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import './SpotifyNowPlayingCard.css';

const SPOTIFY_EMBED_URL =
  'https://open.spotify.com/embed/track/0ct6r3EGTcMLPtrXHDvVjc?utm_source=generator&si=c82dae9f9c93403d';

const SpotifyNowPlayingCard = ({ sectionRef }) => {
  const cardRef = useRef(null);
  const rafRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isDesktop = viewportWidth >= 1100;
  const isMobile = viewportWidth < 640;
  const isFinePointer =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const springCfg = { stiffness: 120, damping: 18 };
  const rotateX = useSpring(rawRotateX, springCfg);
  const rotateY = useSpring(rawRotateY, springCfg);

  useEffect(() => {
    const sectionEl = sectionRef?.current;
    if (!sectionEl || !isDesktop || !isFinePointer || prefersReduced) return undefined;

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (rafRef.current !== null) return;

      const clientX = e.clientX;
      const clientY = e.clientY;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy);

        if (dist > 600) {
          rawRotateX.set(0);
          rawRotateY.set(0);
          return;
        }

        const falloff = Math.max(0, 1 - dist / 600);
        const nx = Math.max(-1, Math.min(1, dx / (rect.width * 0.9)));
        const ny = Math.max(-1, Math.min(1, dy / (rect.height * 0.9)));

        rawRotateY.set(nx * 8 * falloff);
        rawRotateX.set(-ny * 8 * falloff);
      });
    };

    const onPointerLeave = () => {
      rawRotateX.set(0);
      rawRotateY.set(0);
    };

    sectionEl.addEventListener('pointermove', onPointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      sectionEl.removeEventListener('pointermove', onPointerMove);
      sectionEl.removeEventListener('pointerleave', onPointerLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [sectionRef, isDesktop, isFinePointer, prefersReduced, rawRotateX, rawRotateY]);

  const restRotateZ = isDesktop ? (isHoveredOrFocused ? 3 : 6) : isMobile ? 0 : 3;

  // Mobile (<640px): compact embedded player
  if (isMobile) {
    return (
      <aside aria-label="Song I'm listening to" className="mt-8 w-full">
        <div
          className="snp-card relative rounded-[20px] border-[1.5px] border-[#F0552D] p-3 text-[#0B0B08] shadow-[0_18px_40px_rgba(240,85,45,0.14)]"
          style={{ background: '#FFFFFF' }}
        >
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1C1B17] font-semibold">
              ON REPEAT
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#1DB954]">
              Spotify
            </span>
          </div>
          <iframe
            data-testid="embed-iframe"
            title="The Nights by Avicii on Spotify"
            style={{ borderRadius: '12px' }}
            src={SPOTIFY_EMBED_URL}
            width="100%"
            height="152"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Song I'm listening to"
      className={
        isDesktop
          ? 'w-[clamp(260px,24vw,320px)] pointer-events-auto'
          : 'mt-10 w-full max-w-[340px] pointer-events-auto'
      }
    >
      <motion.div
        ref={cardRef}
        data-active={isHoveredOrFocused && !prefersReduced ? 'true' : 'false'}
        onMouseEnter={() => setIsHoveredOrFocused(true)}
        onMouseLeave={() => setIsHoveredOrFocused(false)}
        onFocus={() => setIsHoveredOrFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsHoveredOrFocused(false);
        }}
        initial={
          prefersReduced
            ? { opacity: 1, y: 0, rotateZ: restRotateZ }
            : { opacity: 0, y: 24, rotateZ: isDesktop ? 14 : 3 }
        }
        whileInView={{ opacity: 1, y: isHoveredOrFocused && isDesktop ? -4 : 0, rotateZ: restRotateZ }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        style={{
          perspective: 900,
          rotateX: isDesktop && !prefersReduced ? rotateX : 0,
          rotateY: isDesktop && !prefersReduced ? rotateY : 0,
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
          background: '#FFFFFF',
        }}
        className="snp-card relative rounded-[20px] border-[1.5px] border-[#F0552D] p-3.5 flex flex-col gap-3 text-[#0B0B08] shadow-[0_20px_44px_rgba(240,85,45,0.16)]"
      >
        {/* Top-left inner highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px]"
          style={{
            background: 'linear-gradient(135deg, rgba(240,85,45,0.05) 0%, transparent 45%)',
          }}
        />

        {/* Diagonal sheen */}
        <span className="snp-sheen" aria-hidden="true" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-0.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1C1B17] font-semibold">
            ON REPEAT
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#1DB954]">
            Spotify
          </span>
        </div>

        {/* Official Spotify Embedded Player */}
        <div className="relative z-10 w-full">
          <iframe
            data-testid="embed-iframe"
            title="The Nights by Avicii on Spotify"
            style={{ borderRadius: '12px' }}
            src={SPOTIFY_EMBED_URL}
            width="100%"
            height="352"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      </motion.div>
    </aside>
  );
};

export default SpotifyNowPlayingCard;
