import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Trophy, Calendar, MapPin, Maximize2 } from 'lucide-react';
import { CertificateFrame, SafeImage } from './Frames';
import CircularCarousel from './certificates/CircularCarousel';

import electrosphereImg from '../assets/electrosphere-2026.jpg';
import iiitSuratImg from '../assets/iiit-surat-hackathon.png';
import suHackathonImg from '../assets/su-hackathon-2026.jpg';
import hackTheSpringImg from '../assets/hackthespring.jpeg';

import hackTheSpringCert from '../assets/hack-the-spring.jpeg';
import bountyQuestCert from '../assets/Bounty Quest - 2k26.jpg';
import devHeatCert from '../assets/dev heat 2k26.jpg';
import encodeCert from '../assets/encode.jpg';
import suHackathonCert from '../assets/su-hackathon.jpeg';

const hackathonsList = [
  {
    id: 1,
    title: 'ElectroSphere 2026',
    institution: 'Swaminarayan University',
    badge: '2nd Place Podium 🥈',
    date: 'January 2026',
    location: 'Gujarat, India',
    image: electrosphereImg,
    summary:
      'Developed a cybersecurity awareness platform educating users on online threats with an engaging, interactive UI under the Open Innovation domain.',
    highlights: [
      'Secured 2nd position overall among all competing college teams.',
      'Demonstrated high-pressure technical excellence & rapid prototyping.',
      'Engineered an interactive phishing and threat simulation suite.',
    ],
    tags: ['Open Innovation', '2nd Position', 'Technical Excellence'],
  },
  {
    id: 2,
    title: 'IIIT Surat Hackathon',
    institution: 'Indian Institute of Information Technology',
    badge: '7th Rank National',
    date: '2025',
    location: 'IIIT Surat',
    image: iiitSuratImg,
    summary:
      'Ranked 7th among 30+ elite teams with a full project pitch presented live to judges, industry experts, and peers.',
    highlights: [
      'Secured 7th Rank overall among 30+ university teams.',
      'Defended live project pitch before judge panel under stringent QA.',
      'Sharpened rapid prototyping, socket handling, and architecture speed.',
    ],
    tags: ['IIIT Surat', '7th Rank', '30+ Teams', 'Live Pitch'],
  },
  {
    id: 3,
    title: 'SU Hackathon 2026',
    institution: 'Sangam University — Bhilwara',
    badge: 'Finalist Milestone',
    date: '2026',
    location: 'Bhilwara, Rajasthan',
    image: suHackathonImg,
    summary:
      'Selected as a Finalist among multiple competing teams in a university-level hackathon. Collaborated to develop a real-world software solution under time constraints.',
    highlights: [
      'Finalist among multiple competing university teams.',
      'Collaborated under intense sprint timeframes to architect full stack solution.',
      'Demonstrated problem-solving, clean code, and team execution.',
    ],
    tags: ['University Level', 'Team Work', 'Problem Solving'],
  },
  {
    id: 4,
    title: 'Hack The Spring POS Challenge',
    institution: 'Petpooja & GEC Gandhinagar',
    badge: '36-Hr Sprint Finalist',
    date: 'February 2026',
    location: 'GEC Gandhinagar',
    image: hackTheSpringImg,
    summary:
      'Completed 3 intense rounds in a 36-hour hackathon organized by Petpooja, building an automated restaurant POS system under tight deadlines.',
    highlights: [
      'Completed all 3 elimination rounds in a 36-hour sprint.',
      'Engineered restaurant domain automation & structured billing flows.',
      'Designed real-time kitchen order tracking and management views.',
    ],
    tags: ['Restaurant POS', '36-Hour Sprint', 'Petpooja Challenge'],
  },
];

const certificatesList = [
  {
    id: 1,
    index: '01',
    title: 'ElectroSphere 2026 - 2nd Place',
    organization: 'Swaminarayan University',
    year: 'Jan 2026',
    description:
      'Secured 2nd place overall under the Open Innovation track by engineering an interactive cybersecurity awareness and phishing simulation platform.',
    image: electrosphereImg,
  },
  {
    id: 2,
    index: '02',
    title: 'Hack The Spring POS Challenge',
    organization: 'Petpooja & GEC Gandhinagar',
    year: 'Feb 2026',
    description:
      'Completed all 3 elimination rounds in a 36-hour sprint, architecting an automated restaurant POS system with real-time kitchen order tracking.',
    image: hackTheSpringCert,
  },
  {
    id: 3,
    index: '03',
    title: 'Bounty Quest - 2k26 Algorithm Sprint',
    organization: 'CodingGita',
    year: 'Jan 2026',
    description:
      'Recognized for algorithmic problem-solving, time-complexity optimization, and rapid debugging under competitive programming constraints.',
    image: bountyQuestCert,
  },
  {
    id: 4,
    index: '04',
    title: 'Dev Heat 2k26 Tech Excellence',
    organization: 'Dev Heat Developer Summit',
    year: 'Jan 2026',
    description:
      'Awarded for technical excellence in full-stack architecture, modern UI engineering, and collaborative sprint execution.',
    image: devHeatCert,
  },
  {
    id: 5,
    index: '05',
    title: 'Encode 2026 Technical Challenge',
    organization: 'National Level Technical Symposium',
    year: '2026',
    description:
      'Participated in national-level coding and system design rounds focused on scalable web engineering and structured problem-solving.',
    image: encodeCert,
  },
  {
    id: 6,
    index: '06',
    title: 'SU Hackathon 2026 Finalist Diploma',
    organization: 'Sangam University',
    year: '2026',
    description:
      'Selected as a Finalist among competing university teams, collaborating under tight deadlines to deliver a production-ready software solution.',
    image: suHackathonCert,
  },
];

const HackathonCard = ({
  item,
  idx,
  total,
  scrollYProgress,
  isMobile,
  prefersReduced,
  cardVariants,
}) => {
  const step = 1 / Math.max(1, total - 1);
  const start = idx * step;
  const end = Math.min(1, (idx + 1) * step);

  const targetScale = 1 - Math.min(0.08, (total - 1 - idx) * 0.025);
  const scrollScale = useTransform(scrollYProgress, [start, end], [1, targetScale]);
  const scrollOpacity = useTransform(
    scrollYProgress,
    [start, end],
    [1, idx === total - 1 ? 1 : 0.86]
  );

  const cardDelay = prefersReduced ? 0 : isMobile ? idx * 0.06 : 0;
  const useStickyStack = !isMobile && !prefersReduced;
  const stickyTop = `calc(92px + ${idx * 14}px)`;

  const cardInner = (
    <motion.div
      custom={cardDelay}
      variants={useStickyStack ? undefined : cardVariants}
      initial={prefersReduced || useStickyStack ? false : 'hidden'}
      whileInView={useStickyStack ? undefined : 'visible'}
      viewport={useStickyStack ? undefined : { once: true, amount: 0.1 }}
      style={
        useStickyStack
          ? {
              scale: scrollScale,
              opacity: scrollOpacity,
              transformOrigin: 'top center',
              willChange: 'transform, opacity',
            }
          : undefined
      }
      className="rounded-2xl border border-[#0B0B08]/12 p-6 sm:p-8 lg:p-10 bg-[#F7F6F2]/90 text-[#0B0B08] hover:border-[#F0552D] transition-colors duration-300 group shadow-[0_18px_45px_rgba(0,0,0,0.38)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left: Hackathon Info */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-[#0B0B08]/60 uppercase tracking-widest mb-3">
              <div className="flex items-center gap-1.5">
                <MapPin size={12} className="text-[#F0552D]" />
                <span>{item.institution}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} className="text-[#0B0B08]/45" />
                <span>{item.date}</span>
              </div>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-[#0B0B08] mb-3 group-hover:text-[#F0552D] transition-colors">
              {item.title}
            </h3>

            <p className="text-sm text-[#0B0B08]/75 leading-relaxed mb-5 font-light">
              {item.summary}
            </p>

            <ul className="space-y-1.5 mb-5">
              {item.highlights.map((h, i) => (
                <li key={i} className="text-xs text-[#0B0B08]/70 flex items-start gap-2">
                  <span className="text-[#F0552D] mt-0.5 font-bold">•</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[#0B0B08]/10">
            {item.tags.map((t) => (
              <span
                key={t}
                className="px-2.5 py-0.5 rounded bg-[#0B0B08]/5 font-mono text-[9px] uppercase tracking-wider text-[#0B0B08]/80"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Event Photo Box */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#0B0B08]/10 bg-[#E6E4DE]/40">
            <div className="absolute inset-0 w-full h-full overflow-hidden">
              <SafeImage
                src={item.image}
                alt={item.title}
                aspectRatio="16/10"
                objectFit="cover"
                className="w-full h-full block group-hover:scale-[1.03] transition-transform duration-500"
                fallbackText={item.title}
              />
            </div>

            {/* Achievement Label */}
            <div className="absolute top-3 left-3 px-3 py-1 rounded bg-[#0B0B08]/90 text-[#E6E4DE] font-mono text-[10px] uppercase tracking-wider font-bold shadow-md z-10 pointer-events-none">
              {item.badge}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (!useStickyStack) {
    return cardInner;
  }

  return (
    <div
      className="sticky w-full"
      style={{
        top: stickyTop,
        zIndex: idx + 1,
        marginBottom: idx === total - 1 ? '0px' : '48px',
      }}
    >
      {cardInner}
    </div>
  );
};

const Honors = () => {
  const hackathonsStackRef = useRef(null);
  const { scrollYProgress: hackathonsScrollYProgress } = useScroll({
    target: hackathonsStackRef,
    offset: ['start start', 'end end'],
  });

  const prefersReduced = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') return window.innerWidth < 768;
    return false;
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: isMobile ? 20 : 40 },
    visible: (customDelay = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: isMobile ? 0.55 : 0.7,
        ease: [0.16, 1, 0.3, 1],
        delay: customDelay,
      },
    }),
  };

  const imageMaskVariants = {
    hidden: {
      clipPath: 'inset(100% 0% 0% 0%)',
      WebkitClipPath: 'inset(100% 0% 0% 0%)',
    },
    visible: (customDelay = 0) => ({
      clipPath: 'inset(0% 0% 0% 0%)',
      WebkitClipPath: 'inset(0% 0% 0% 0%)',
      transition: {
        duration: 0.9,
        ease: [0.16, 1, 0.3, 1],
        delay: customDelay + 0.1,
      },
    }),
  };

  const badgeVariants = {
    hidden: { opacity: 0, x: -16 },
    visible: (customDelay = 0) => ({
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
        delay: customDelay + 0.18,
      },
    }),
  };

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const savedScrollY = useRef(0);
  const lightboxRef = useRef(null);
  const lastActiveElementRef = useRef(null);

  const activeCert = lightboxIndex !== null ? certificatesList[lightboxIndex] : null;
  const isLightboxOpen = lightboxIndex !== null;

  // Lock background scroll, pause Lenis, and trap focus while Lightbox is open
  useEffect(() => {
    if (!isLightboxOpen) return;

    savedScrollY.current = window.scrollY || window.pageYOffset || 0;
    lastActiveElementRef.current = document.activeElement;
    window.__isModalOpen = true;
    document.body.dataset.modalOpen = 'true';
    window.dispatchEvent(new Event('modalStateChange'));

    if (typeof window !== 'undefined' && window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const preventScroll = (e) => {
      e.preventDefault();
    };
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });

    const focusTimer = setTimeout(() => {
      if (lightboxRef.current) {
        const focusables = lightboxRef.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
        if (focusables.length > 0) focusables[0].focus();
      }
    }, 40);

    const handleTabTrap = (e) => {
      if (e.key !== 'Tab' || !lightboxRef.current) return;
      const focusables = Array.from(
        lightboxRef.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
      if (focusables.length === 0) return;
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    window.addEventListener('keydown', handleTabTrap);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', handleTabTrap);
      window.__isModalOpen = false;
      delete document.body.dataset.modalOpen;
      window.dispatchEvent(new Event('modalStateChange'));
      if (typeof window !== 'undefined' && window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (savedScrollY.current !== undefined) {
        window.scrollTo(0, savedScrollY.current);
        window.lenis?.scrollTo(savedScrollY.current, { immediate: true });
      }
      if (lastActiveElementRef.current && typeof lastActiveElementRef.current.focus === 'function') {
        lastActiveElementRef.current.focus();
      }
    };
  }, [isLightboxOpen]);

  const handleNext = useCallback(() => {
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev + 1) % certificatesList.length);
    }
  }, [lightboxIndex]);

  const handlePrev = useCallback(() => {
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev - 1 + certificatesList.length) % certificatesList.length);
    }
  }, [lightboxIndex]);

  const handleClose = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, handleNext, handlePrev, handleClose]);

  return (
    <section
      id="honors"
      data-theme="ink"
      className="relative py-10 sm:py-14 bg-[#0B0B08] text-[#E6E4DE] select-none scroll-mt-24 border-t border-[#8A8880]/25"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16">
        
        {/* Section Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 20 : 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-[#8A8880]/20 mb-16"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#F0552D] font-bold">
                05 // COMPETITIVE HONORS &amp; CERTIFICATES
              </span>
              <motion.span
                initial={prefersReduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                style={{ transformOrigin: 'left' }}
                className="h-[1px] w-12 bg-[#F0552D] origin-left"
              />
            </div>
            <h2
              className="font-semibold tracking-[-0.04em] text-[#E6E4DE]"
              style={{ fontSize: 'clamp(44px, min(8vw, 12vh), 110px)', lineHeight: 0.9, textWrap: 'balance' }}
            >
              Hackathons &amp; Credentials.
            </h2>
          </div>

          <p className="font-mono text-xs uppercase tracking-widest text-[#8A8880] max-w-xs">
            Where dedication meets recognition — high-pressure milestones earned across national hackathons.
          </p>
        </motion.div>

        {/* 1. Hackathon Event Showcase (Stacked Scroll-Driven Cards on Desktop, Vertical Stack on Mobile) */}
        <div
          ref={hackathonsStackRef}
          className={
            isMobile || prefersReduced
              ? 'flex flex-col gap-6 mb-24'
              : 'relative w-full pb-8 mb-24'
          }
        >
          {hackathonsList.map((item, idx) => (
            <HackathonCard
              key={item.id}
              item={item}
              idx={idx}
              total={hackathonsList.length}
              scrollYProgress={hackathonsScrollYProgress}
              isMobile={isMobile}
              prefersReduced={prefersReduced}
              cardVariants={cardVariants}
              imageMaskVariants={imageMaskVariants}
              badgeVariants={badgeVariants}
            />
          ))}
        </div>

        {/* 2. Verified Certificates (Dark Editorial Stacked Showcase) */}
        <div className="pt-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between mb-10 pb-4 border-b border-[#8A8880]/20"
          >
            <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-[#E6E4DE] font-bold">
              VERIFIED DIPLOMAS &amp; ACCREDITATIONS
            </h3>
            <span className="font-mono text-xs text-[#F0552D] font-bold">
              {String(certificatesList.length).padStart(2, '0')} ISSUED DOCUMENTS
            </span>
          </motion.div>

          <div className="relative left-1/2 -translate-x-1/2 w-[94vw] max-w-[1680px]">
            <div className="relative w-full h-[300px] sm:h-[380px] md:h-[430px]">
              <CircularCarousel
                items={certificatesList.map((cert) => ({
                  src: cert.image,
                  alt: `${cert.title} — ${cert.organization}`,
                  title: cert.title,
                  subtitle: cert.organization,
                }))}
                preset="cylinder"
                intro="rise"
                cardWidth={isMobile ? 250 : 440}
                aspectRatio={1.35}
                gap={isMobile ? 25 : 72}
                perspective={2200}
                speed={10}
                direction="left"
                autoplay="drift"
                draggable={true}
                momentum={0.6}
                snap={true}
                pauseOnHover={false}
                focusOnClick={true}
                depthFade={0.65}
                fadeColor="#0A0A09"
                stretch={0.3}
                parallax={0.2}
                captions={false}
                onChange={setActiveCarouselIndex}
                onItemClick={(_, idx) => {
                  if (idx === activeCarouselIndex) {
                    setLightboxIndex(idx);
                  }
                }}
              />

              {/* Expand / Fullscreen trigger for active certificate */}
              <button
                type="button"
                onClick={() => setLightboxIndex(activeCarouselIndex)}
                aria-label={`Expand ${certificatesList[activeCarouselIndex]?.title || 'certificate'} preview`}
                className="absolute top-4 right-4 z-20 inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141413]/85 hover:bg-[#F0552D] text-[#E6E4DE] hover:text-[#0B0B08] border border-[#8A8880]/25 hover:border-[#F0552D] backdrop-blur-md transition-colors duration-200 cursor-pointer"
              >
                <Maximize2 size={15} />
                <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] font-bold">
                  Expand
                </span>
              </button>
            </div>

            {/* Active Certificate Editorial Info */}
            {certificatesList[activeCarouselIndex] && (
              <div className="mt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-[#8A8880]/15 pt-3">
                <div>
                  <div className="flex items-center gap-3 font-mono text-sm uppercase tracking-[0.2em] mb-1">
                    <span className="text-[#F0552D] font-bold">
                      {certificatesList[activeCarouselIndex].index}
                    </span>
                    <span className="text-[#8A8880]">•</span>
                    <span className="text-[#B5B2A8]">
                      {certificatesList[activeCarouselIndex].year}
                    </span>
                  </div>
                  <h4 className="text-xl sm:text-3xl font-bold text-[#E6E4DE] tracking-tight">
                    {certificatesList[activeCarouselIndex].title}
                  </h4>
                  <p className="font-mono text-sm text-[#B5B2A8] mt-1">
                    {certificatesList[activeCarouselIndex].organization}
                  </p>
                </div>

                {/* Visual indicator dots */}
                <div className="flex items-center gap-2" aria-label="Certificate indicators">
                  {certificatesList.map((cert, idx) => (
                    <span
                      key={cert.id}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeCarouselIndex
                          ? 'w-6 bg-[#F0552D]'
                          : 'w-1.5 bg-[#8A8880]/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ACCESSIBLE LIGHTBOX MODAL */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeCert && (
              <motion.div
                ref={lightboxRef}
                data-lenis-prevent="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={handleClose}
                style={{ overscrollBehavior: 'contain' }}
                className="fixed inset-0 z-[600] bg-[#0B0B08]/96 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8 cursor-zoom-out select-none overscroll-contain"
                role="dialog"
                aria-modal="true"
                aria-label={activeCert.title}
                tabIndex={-1}
              >
                {/* Top Controls */}
                <div
                  className="w-full flex items-center justify-between px-2 sm:px-6 py-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="font-mono text-xs text-[#8A8880] uppercase tracking-widest flex items-center gap-3">
                    <span className="text-[#F0552D] font-bold">{activeCert.index}</span>
                    <span className="hidden sm:inline">// VERIFIED CREDENTIAL VIEWER</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePrev}
                      className="px-3 py-1.5 rounded-full border border-[#8A8880]/30 font-mono text-[11px] uppercase tracking-widest text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors flex items-center gap-1 cursor-pointer"
                      aria-label="Previous certificate"
                    >
                      <ChevronLeft size={14} />
                      <span className="hidden sm:inline">PREV</span>
                    </button>
                    <button
                      onClick={handleNext}
                      className="px-3 py-1.5 rounded-full border border-[#8A8880]/30 font-mono text-[11px] uppercase tracking-widest text-[#E6E4DE] hover:border-[#F0552D] hover:text-[#F0552D] transition-colors flex items-center gap-1 cursor-pointer"
                      aria-label="Next certificate"
                    >
                      <span className="hidden sm:inline">NEXT</span>
                      <ChevronRight size={14} />
                    </button>
                    <button
                      onClick={handleClose}
                      className="w-8 h-8 rounded-full bg-[#F0552D] text-[#E6E4DE] flex items-center justify-center hover:scale-105 transition-transform ml-2 cursor-pointer font-bold"
                      aria-label="Close viewer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* Main Lightbox Image Viewport */}
                <div
                  className="flex-1 max-w-5xl w-full mx-auto flex items-center justify-center p-2 sm:p-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative max-h-[75vh] w-full rounded-2xl overflow-hidden border border-[#8A8880]/30 bg-[#0B0B08] shadow-2xl flex items-center justify-center p-2">
                    <img
                      src={activeCert.image}
                      alt={activeCert.title}
                      className="max-h-[72vh] w-auto max-w-full object-contain rounded-xl"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>

                {/* Bottom Caption Bar */}
                <div
                  className="w-full text-center py-2 border-t border-[#8A8880]/20 font-mono text-xs text-[#8A8880] uppercase tracking-widest flex items-center justify-between px-4 sm:px-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>{activeCert.organization} · {activeCert.year}</span>
                  <span className="font-bold text-[#E6E4DE]">{activeCert.title}</span>
                  <span className="text-[#F0552D]">{lightboxIndex + 1} / {certificatesList.length}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};

export default React.memo(Honors);
