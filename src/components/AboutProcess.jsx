import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import AboutPhotoDeck from './AboutPhotoDeck';

const AboutProcess = () => {
  return (
    <section
      id="about"
      data-theme="ink"
      className="relative w-full bg-[#0B0B08] text-[#E6E4DE] select-none scroll-mt-24 border-t border-[#8A8880]/20"
    >
      <div className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-24 sm:py-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Left Column: Text & Cards */}
          <div className="md:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#F0552D] font-bold">
                02 // ABOUT &amp; PROCESS
              </span>
              <span className="h-[1px] w-12 bg-[#F0552D]" />
            </div>

            <h2
              className="font-semibold tracking-[-0.04em] text-[#E6E4DE] mb-6"
              style={{
                fontSize: 'clamp(40px, 7vw, 92px)',
                lineHeight: 0.94,
                textWrap: 'balance',
              }}
            >
              Passion for <br /> quality development.
            </h2>

            <div className="space-y-4 text-base sm:text-lg text-[#8A8880] font-light leading-relaxed max-w-2xl mb-10">
              <p>
                I am a passionate <strong className="font-semibold text-[#E6E4DE]">Full Stack Developer</strong> and a 2nd year B.Tech in Computer Science student at <strong className="font-semibold text-[#E6E4DE]">CodingGita</strong> (2025–2029).
              </p>
              <p>
                I specialize in bridging the gap between innovative design and robust back-end logic. From crafting pixel-perfect interfaces to architecting scalable server-side systems, I thrive on building end-to-end solutions that are both functional and performant. My goal is to master the entire modern web stack.
              </p>
            </div>

            {/* 2-Column Pill Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 max-w-2xl">
              <div className="rounded-2xl border border-[#8A8880]/20 bg-[#141410] p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F0552D] font-bold mb-3">
                  // CORE ARCHITECTURE
                </div>
                <ul className="space-y-1.5 text-sm text-[#E6E4DE]/85 font-light">
                  <li>• Scalable Client-Server Design</li>
                  <li>• Real-Time Sockets &amp; Emergency APIs</li>
                  <li>• High Core Web Vitals &amp; 60fps</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#8A8880]/20 bg-[#141410] p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F0552D] font-bold mb-3">
                  // DESIGN SYSTEMS
                </div>
                <ul className="space-y-1.5 text-sm text-[#E6E4DE]/85 font-light">
                  <li>• Figma Wireframe &amp; Interactive Flow</li>
                  <li>• Accessible Contrast &amp; Fluid Typography</li>
                  <li>• Production Deployment on Vercel</li>
                </ul>
              </div>
            </div>

            {/* Action Button */}
            <div>
              <a
                href="#work"
                className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#E6E4DE] text-[#0B0B08] font-mono text-xs uppercase tracking-widest font-bold hover:bg-[#F0552D] hover:text-white transition-colors duration-200"
              >
                <span>View Full Journey</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* Right Column: Auto-Rotating 3-Photo Deck */}
          <div className="block md:col-span-4 md:pl-4 lg:pl-8 mt-6 md:mt-0">
            <AboutPhotoDeck />
          </div>
        </div>
      </div>
    </section>
  );
};

export default React.memo(AboutProcess);
