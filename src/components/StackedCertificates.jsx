import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SafeImage } from './Frames';

const StackedCertificateCard = ({
  cert,
  index,
  total,
  scrollYProgress,
  onSelect,
  prefersReduced,
  isMobile,
}) => {
  // Each card's active window in [0, 1] scroll progress
  const step = 1 / Math.max(1, total - 1);
  const start = index * step;
  const end = Math.min(1, (index + 1) * step);

  // Subtle scale-down & opacity dim as subsequent cards stack on top
  const targetScale = 1 - Math.min(0.08, (total - 1 - index) * 0.022);
  const scale = useTransform(
    scrollYProgress,
    [start, end],
    [1, targetScale]
  );
  const opacity = useTransform(
    scrollYProgress,
    [start, end],
    [1, index === total - 1 ? 1 : 0.88]
  );

  const stickyTop = `calc(92px + ${index * 14}px)`;

  if (isMobile || prefersReduced) {
    return (
      <motion.article
        initial={prefersReduced ? false : { opacity: 0, y: 24 }}
        whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => onSelect(index)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(index);
          }
        }}
        aria-label={`View certificate: ${cert.title}`}
        className="group relative w-full rounded-2xl bg-[#F7F6F2] text-[#0B0B08] border border-[#0B0B08]/15 overflow-hidden shadow-lg cursor-pointer transition-colors duration-200 hover:border-[#F0552D]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0552D]"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-5 sm:p-6 items-center">
          {/* Left: Metadata */}
          <div className="md:col-span-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-[#0B0B08]/60 mb-3">
                <span className="text-[#F0552D] font-bold">CERT // {cert.index}</span>
                <span>{cert.year}</span>
              </div>
              <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0B08] leading-snug group-hover:text-[#F0552D] transition-colors duration-200">
                {cert.title}
              </h4>
              <p className="font-mono text-xs uppercase tracking-wider text-[#0B0B08]/60 mt-2">
                {cert.organization}
              </p>
              {cert.description && (
                <p className="text-sm text-[#0B0B08]/75 leading-relaxed mt-3">
                  {cert.description}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#F0552D] pt-2 border-t border-[#0B0B08]/10">
              <span>Inspect Credential</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>

          {/* Right: Contained Certificate Image */}
          <div className="md:col-span-7">
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#E6E4DE]/50 border border-[#0B0B08]/10">
              <SafeImage
                src={cert.image}
                alt={cert.title}
                className="w-full h-full object-contain p-1.5"
                aspectRatio="16/10"
              />
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <div
      className="sticky w-full"
      style={{
        top: stickyTop,
        zIndex: index + 1,
        marginBottom: index === total - 1 ? '0px' : '48px',
      }}
    >
      <motion.article
        style={{
          scale,
          opacity,
          transformOrigin: 'top center',
          willChange: 'transform, opacity',
        }}
        onClick={() => onSelect(index)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(index);
          }
        }}
        aria-label={`View certificate: ${cert.title}`}
        className="group relative w-full rounded-2xl bg-[#F7F6F2] text-[#0B0B08] border border-[#0B0B08]/15 overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.45)] cursor-pointer transition-colors duration-200 hover:border-[#F0552D]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0552D]"
      >
        {/* Subtle top coral accent bar */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#F0552D] via-[#F0552D]/40 to-transparent" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 p-6 sm:p-8 lg:p-10 items-center">
          {/* Left: Certificate Title & Metadata */}
          <div className="md:col-span-5 flex flex-col justify-between h-full gap-6">
            <div>
              <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.22em] text-[#0B0B08]/60 mb-4">
                <span className="text-[#F0552D] font-bold">
                  {cert.index} / {String(total).padStart(2, '0')}
                </span>
                <span>{cert.year}</span>
              </div>

              <h4 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#0B0B08] leading-[1.15] group-hover:text-[#F0552D] transition-colors duration-200">
                {cert.title}
              </h4>

              <p className="font-mono text-xs uppercase tracking-widest text-[#0B0B08]/60 mt-3">
                {cert.organization}
              </p>

              {cert.description && (
                <p className="text-sm text-[#0B0B08]/75 leading-relaxed mt-4">
                  {cert.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#0B0B08]/10 font-mono text-[11px] uppercase tracking-widest">
              <span className="text-[#0B0B08]/60">Verified Document</span>
              <span className="inline-flex items-center gap-1.5 text-[#F0552D] font-semibold">
                Inspect
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>

          {/* Right: Certificate Image Frame */}
          <div className="md:col-span-7">
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#E6E4DE]/50 border border-[#0B0B08]/10">
              <SafeImage
                src={cert.image}
                alt={cert.title}
                className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
                aspectRatio="16/10"
              />
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
};

const StackedCertificates = ({
  certificates,
  onSelectCert,
  prefersReduced,
  isMobile,
}) => {
  const stackRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div
      ref={stackRef}
      className={
        isMobile || prefersReduced
          ? 'flex flex-col gap-5'
          : 'relative w-full pb-8'
      }
    >
      {certificates.map((cert, idx) => (
        <StackedCertificateCard
          key={cert.id}
          cert={cert}
          index={idx}
          total={certificates.length}
          scrollYProgress={scrollYProgress}
          onSelect={onSelectCert}
          prefersReduced={prefersReduced}
          isMobile={isMobile}
        />
      ))}
    </div>
  );
};

export default React.memo(StackedCertificates);
