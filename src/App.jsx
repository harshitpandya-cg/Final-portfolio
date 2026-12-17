import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import CustomCursor from './components/CustomCursor';
import ThemeSwitch from './components/ThemeSwitch';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Work from './components/Work';
import AboutProcess from './components/AboutProcess';
import AboutMarqueeBand from './components/AboutMarqueeBand';
import Skills from './components/Skills';
import HighlightsCarousel from './components/HighlightsCarousel';
import Honors from './components/Honors';
import ServicesAcademics from './components/ServicesAcademics';
import Footer from './components/Footer';
import SectionGap from './components/SectionGap';
import { smoothScrollTo } from './utils/smoothScroll';

const App = () => {
  // Intro state: plays intro on load/reload unless user requested reduced motion
  const [introState, setIntroState] = useState(() => {
    if (typeof window === 'undefined') return 'done';
    try {
      sessionStorage.removeItem('hp_intro_seen');
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return prefersReduced ? 'done' : 'building';
    } catch {
      return 'done';
    }
  });

  // Listen to HTML/CSS intro lifecycle events
  useEffect(() => {
    if (introState === 'done') return;

    const onRevealStart = () => {
      setIntroState('revealing');
    };

    const onDone = () => {
      setIntroState('done');
      if (typeof window !== 'undefined') {
        if (window.scrollY <= 10) {
          window.scrollTo(0, 0);
          if (window.lenis) {
            window.lenis.scrollTo(0, { immediate: true });
          }
        }
        if (window.lenis) {
          window.lenis.start();
        }
        ScrollTrigger.refresh();
        window.dispatchEvent(new CustomEvent('scroll'));
      }
    };

    window.addEventListener('hp-intro-reveal-start', onRevealStart);
    window.addEventListener('hp-intro-done', onDone);

    return () => {
      window.removeEventListener('hp-intro-reveal-start', onRevealStart);
      window.removeEventListener('hp-intro-done', onDone);
    };
  }, [introState]);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
      }
      window.scrollTo(0, 0);
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });

    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    lenis.scrollTo(0, { immediate: true });

    let animId = 0;
    function raf(time) {
      lenis.raf(time);
      animId = requestAnimationFrame(raf);
    }
    animId = requestAnimationFrame(raf);

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
        animId = 0;
      } else if (!animId) {
        animId = requestAnimationFrame(raf);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cancelAnimationFrame(animId);
      lenis.destroy();
      delete window.lenis;
    };
  }, []);

  // Sync Lenis state with intro completion
  useEffect(() => {
    if (introState !== 'done' && window.lenis) {
      window.lenis.stop();
    } else if (introState === 'done' && window.lenis) {
      window.lenis.start();
    }
  }, [introState]);

  // Global anchor click interception for smooth cinematic scroll
  useEffect(() => {
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      // Only intercept in-page hash links (e.g., "#work", "#", "#contact")
      if (href.startsWith('#')) {
        e.preventDefault();

        // While modal is open, clicks must do nothing
        if (window.__isModalOpen || document.body.dataset.modalOpen === 'true') {
          return;
        }

        smoothScrollTo(href);
      }
    };

    const handleHashChange = (e) => {
      // If modal is open, prevent hash updates in the address bar
      if (window.__isModalOpen || document.body.dataset.modalOpen === 'true') {
        e.preventDefault();
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };

    document.addEventListener('click', handleAnchorClick);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Compute site-frame counter-zoom inline styles
  // Cleaned to null once 'done' so transform: none never disrupts position: sticky/fixed
  const getSiteFrameStyle = () => {
    if (introState === 'building') {
      return {
        opacity: 0.85,
        pointerEvents: 'none',
      };
    }
    if (introState === 'revealing') {
      return {
        opacity: 1,
        transition: 'opacity 1.4s cubic-bezier(0.76, 0, 0.24, 1)',
        pointerEvents: 'none',
      };
    }
    return undefined; // Clean unconstrained layout once intro finishes
  };

  return (
    <>

      {/* Lerped Shard/Diamond Cursor */}
      <CustomCursor />

      {/* Subtle Film-Grain Overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Site Frame with 24px Rounded Corners */}
      <div className="min-h-screen bg-[var(--bg-primary,#0B0B08)] p-2 sm:p-3 md:p-4 transition-colors duration-300">
        <div
          style={getSiteFrameStyle()}
          className="site-frame min-h-screen relative bg-[var(--bg-primary,#0B0B08)] transition-colors duration-300"
        >
          {/* Hanging Light-Bulb Pull Cord Theme Switch (Fixed Top-Right) */}
          <ThemeSwitch />

          {/* Fixed Navigation */}
          <Navbar />

          {/* Main Layout Following Exact Approved Section Sequence */}
          <main className="relative w-full">
            {/* 01. Hero (Pinned, Dark #0B0B08, 300vh, 3D Monogram, 3-Beat Story) */}
            <Hero />

            {/* 02. Work / Projects (Paper #E6E4DE) */}
            <Work />

            {/* 03. About & Process (Ink #0B0B08) */}
            <AboutProcess />

            {/* 03b. ScrollVelocity Roles Marquee Band */}
            <AboutMarqueeBand />

            {/* 04. Skills / Arsenal (Ink #0B0B08) */}
            <Skills />

            <SectionGap />

            {/* 05. Highlights & Recognition Quote Carousel (Ink #0B0B08) */}
            <HighlightsCarousel />

            <SectionGap />

            {/* 06. Honors, Hackathons & Certificates (Ink #0B0B08) */}
            <Honors />

            <SectionGap />

            {/* 07. Services & Academics (Ink #0B0B08) */}
            <ServicesAcademics />

            <SectionGap />

            {/* 09. Footer / Get In Touch (Ink #0B0B08) */}
            <Footer />
          </main>
        </div>
      </div>
    </>
  );
};

export default App;
