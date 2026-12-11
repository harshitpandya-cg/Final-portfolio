import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FaGithub, FaLinkedin, FaTwitter, FaYoutube } from 'react-icons/fa';
import { SiLeetcode } from 'react-icons/si';
import { smoothScrollTo } from '../utils/smoothScroll';
import Logo from './Logo';

const StaggeredMenu = lazy(() => import('./StaggeredMenu/StaggeredMenu'));

const Navbar = () => {
  const [activeTheme, setActiveTheme] = useState('ink'); // 'ink' | 'paper'
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('work');
  const [hoveredLink, setHoveredLink] = useState(null);
  const [currentTime, setCurrentTime] = useState('');
  const [currentMode, setCurrentMode] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-mode') || 'dark';
    }
    return 'dark';
  });

  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const lastActiveElementRef = useRef(null);
  const progressBarRef = useRef(null);
  const compactProgressBarRef = useRef(null);

  // Function to detect which section is currently under the navbar (Y = 60px)
  const detectThemeAtNav = useCallback(() => {
    if (typeof window === 'undefined') return;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    // At the top of the page, the nav is always above the hero section (data-theme="ink")
    if (scrollY <= 80) {
      setActiveTheme('ink');
      return;
    }

    const navY = 60;
    const sections = document.querySelectorAll('section[data-theme]');
    for (let i = 0; i < sections.length; i++) {
      const rect = sections[i].getBoundingClientRect();
      if (rect.top <= navY && rect.bottom > navY) {
        const theme = sections[i].getAttribute('data-theme');
        if (theme === 'ink' || theme === 'paper') {
          setActiveTheme(theme);
          return;
        }
      }
    }
  }, []);

  // Observe theme mode changes on <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const mo = new MutationObserver(() => {
      setCurrentMode(document.documentElement.getAttribute('data-mode') || 'dark');
      detectThemeAtNav();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => mo.disconnect();
  }, [detectThemeAtNav]);

  // Live Clock for Asia/Kolkata (Gandhinagar, IST)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setCurrentTime(timeStr);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Screen width detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll Progress Calculation (0 to 100%), Compact Threshold, and Active Theme Detection
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY || window.pageYOffset || 0;
          const scrolled = scrollY >= 80;

          setIsScrolled((prev) => {
            if (prev !== scrolled) {
              detectThemeAtNav();
              return scrolled;
            }
            return prev;
          });

          const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
          const pct = totalScroll > 0 ? Math.min(100, Math.max(0, (scrollY / totalScroll) * 100)) : 0;
          const pctStr = `${pct}%`;

          if (progressBarRef.current) {
            progressBarRef.current.style.width = pctStr;
          }
          if (compactProgressBarRef.current) {
            compactProgressBarRef.current.style.width = pctStr;
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    const timer0 = setTimeout(detectThemeAtNav, 50);

    // Re-check after dynamic components (like DesktopHero) finish mounting
    const timer1 = setTimeout(detectThemeAtNav, 200);
    const timer2 = setTimeout(detectThemeAtNav, 800);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timer0);
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [detectThemeAtNav]);

  // Theme Detection via IntersectionObserver on sections with data-theme="ink|paper"
  useEffect(() => {
    const sections = document.querySelectorAll('section[data-theme]');
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      () => {
        // Run precise Y-coordinate bounding rect check to determine section directly under nav
        detectThemeAtNav();
      },
      {
        rootMargin: '0px 0px -75% 0px',
        threshold: [0, 0.1, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [detectThemeAtNav]);

  // Active section detection via IntersectionObserver
  useEffect(() => {
    const targets = ['work', 'about', 'skills', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.__isModalOpen) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -60% 0px', threshold: 0 }
    );

    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  // Lenis stop/start & focus trap for full-screen menu overlay
  useEffect(() => {
    if (menuOpen) {
      lastActiveElementRef.current = document.activeElement;

      if (typeof window !== 'undefined' && window.lenis && typeof window.lenis.stop === 'function') {
        window.lenis.stop();
      }
      document.body.style.overflow = 'hidden';

      const timer = setTimeout(() => {
        if (menuRef.current) {
          const focusables = menuRef.current.querySelectorAll('button, a[href]');
          if (focusables.length > 0) focusables[0].focus();
        }
      }, 80);

      const handleKey = (e) => {
        if (e.key === 'Escape') {
          setMenuOpen(false);
          buttonRef.current?.focus();
        } else if (e.key === 'Tab' && menuRef.current) {
          const focusables = Array.from(
            menuRef.current.querySelectorAll('button, a[href]')
          ).filter((el) => !el.hasAttribute('disabled'));
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener('keydown', handleKey);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', handleKey);
        if (typeof window !== 'undefined' && window.lenis && typeof window.lenis.start === 'function') {
          window.lenis.start();
        }
        document.body.style.overflow = '';
      };
    } else {
      if (typeof window !== 'undefined' && window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
      document.body.style.overflow = '';
    }
  }, [menuOpen]);

  const navLinks = [
    { name: 'Work', href: '#work', index: '01' },
    { name: 'About', href: '#about', index: '02' },
    { name: 'Skills', href: '#skills', index: '03' },
    { name: 'Contact', href: '#contact', index: '04' },
  ];

  const socials = [
    { name: 'GitHub', href: 'https://github.com/harshitpandya-cg', icon: <FaGithub size={16} /> },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/harshitpandya2911/', icon: <FaLinkedin size={16} /> },
    { name: 'Twitter', href: 'https://x.com/HarshitP68223', icon: <FaTwitter size={16} /> },
    { name: 'YouTube', href: 'https://www.youtube.com/@harshitpandya2911', icon: <FaYoutube size={16} /> },
    { name: 'LeetCode', href: 'https://leetcode.com/u/harshit_pandya01/', icon: <SiLeetcode size={16} /> },
  ];

  const handleMenuLinkClick = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    setTimeout(() => {
      smoothScrollTo(href);
    }, 300);
  };

  const isLightMode = currentMode === 'light';
  const isInk = activeTheme === 'ink';
  const isCompact = isMobile || isScrolled;

  const headerBgClass = isCompact
    ? 'bg-transparent border-transparent shadow-none px-0 py-0'
    : isLightMode
    ? 'bg-[rgba(243,241,236,0.92)] text-[#0B0B08] border border-[rgba(11,11,8,0.12)] shadow-xl backdrop-blur-xl px-5 py-3.5'
    : isInk
    ? 'bg-[rgba(11,11,8,0.85)] text-[#E6E4DE] border border-[rgba(138,136,128,0.2)] shadow-2xl backdrop-blur-xl px-5 py-3.5'
    : 'bg-[rgba(230,228,222,0.88)] text-[#0B0B08] border border-[rgba(11,11,8,0.12)] shadow-xl backdrop-blur-xl px-5 py-3.5';

  return (
    <>
      {/* Top Floating Header Track */}
      <div className="fixed top-4 left-4 right-4 md:top-6 md:left-8 md:right-8 z-[300] pointer-events-none select-none">
        <header
          className={`relative rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${headerBgClass}`}
          style={!isCompact ? { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' } : {}}
        >
          <div className="w-full flex items-center justify-between relative pointer-events-auto">
            {/* Logo / Monogram (Left) */}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                smoothScrollTo('#');
              }}
              className="flex items-center group shrink-0"
              aria-label="Harshit Pandya Portfolio - Back to top"
            >
              <Logo size={isMobile ? 36 : 40} glow alt="Harshit Pandya logo" />
            </a>

            {/* Nav Links (Center, Collapses smoothly on scroll) */}
            <nav
              className="hidden lg:flex items-center space-x-8 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]"
              style={{
                opacity: isCompact ? 0 : 1,
                transform: isCompact ? 'translateY(-12px)' : 'translateY(0)',
                pointerEvents: isCompact ? 'none' : 'auto',
              }}
            >
              {navLinks.map((link) => {
                const isActive = activeSection === link.name.toLowerCase();
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    className={`group relative flex items-baseline gap-1.5 py-1 text-xs uppercase tracking-[0.2em] font-mono transition-colors duration-200 ${
                      isLightMode
                        ? 'text-[#0B0B08]/75 hover:text-[#0B0B08]'
                        : isInk
                        ? 'text-[#8A8880] hover:text-[#E6E4DE]'
                        : 'text-[#0B0B08]/65 hover:text-[#0B0B08]'
                    }`}
                  >
                    <span className={`text-[10px] font-bold ${isLightMode ? 'text-[#D63B13]' : isInk ? 'text-[#F0552D]' : 'text-[#D63B13]'}`}>
                      {link.index}
                    </span>
                    <span className="font-medium">{link.name}</span>
                    <span
                      className={`absolute bottom-0 left-0 h-[1.5px] transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      } ${isLightMode ? 'bg-[#D63B13]' : isInk ? 'bg-[#F0552D]' : 'bg-[#D63B13]'}`}
                    />
                  </a>
                );
              })}
            </nav>

            {/* Right Action: Pill CTA (Collapses smoothly on scroll) */}
            <div
              className="hidden lg:flex items-center transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] shrink-0"
              style={{
                opacity: isCompact ? 0 : 1,
                transform: isCompact ? 'scale(0.85)' : 'scale(1)',
                pointerEvents: isCompact ? 'none' : 'auto',
              }}
            >
              <a
                href="#contact"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-mono text-[11px] uppercase tracking-widest transition-all duration-300 group border whitespace-nowrap shrink-0 ${
                  isLightMode
                    ? 'border-[#0B0B08]/30 text-[#0B0B08] hover:border-[#D63B13] hover:bg-[#D63B13] hover:text-[#E6E4DE]'
                    : isInk
                    ? 'border-[#8A8880]/40 text-[#E6E4DE] hover:border-[#F0552D] hover:bg-[#F0552D] hover:text-[#0B0B08]'
                    : 'border-[#0B0B08]/30 text-[#0B0B08] hover:border-[#D63B13] hover:bg-[#D63B13] hover:text-[#E6E4DE]'
                }`}
              >
                <span className="font-semibold">Let's Collaborate</span>
                <ArrowUpRight
                  size={13}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </a>
            </div>

            {/* StaggeredMenu toggle occupies top-right */}
            <div className="w-[96px] h-[44px] shrink-0" aria-hidden="true" />
          </div>

          {/* Simultaneous Scroll Completion Progress Line (Full Nav state) */}
          {!isCompact && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-black/5 overflow-hidden rounded-b-2xl">
              <div
                ref={progressBarRef}
                className="h-full bg-[#F0552D] transition-[width] duration-75 ease-out"
                style={{ width: '0%' }}
              />
            </div>
          )}
        </header>

        {/* Compact Mode Scroll Progress Line at Top Edge */}
        {isCompact && (
          <div className="fixed top-0 left-0 right-0 h-[2px] bg-black/10 overflow-hidden z-[300]">
            <div
              ref={compactProgressBarRef}
              className="h-full bg-[#F0552D] transition-[width] duration-75 ease-out"
              style={{ width: '0%' }}
            />
          </div>
        )}
      </div>

      {/* STAGGERED MENU (Lazy-loaded GSAP menu) */}
      <Suspense fallback={null}>
        <StaggeredMenu
          position="right"
          isFixed
          displayItemNumbering
          displaySocials
          showLogo={false}
          logoNode={<Logo size={48} glow alt="Harshit Pandya logo" />}
          toggleVisible={isCompact || isMobile}
          colors={isLightMode ? ["#F0552D", "#D9D6CE"] : ["#F0552D", "#1C1B17"]}
          accentColor="#F0552D"
          menuButtonColor={isLightMode ? '#0B0B08' : '#E6E4DE'}
          openMenuButtonColor={isLightMode ? "#0B0B08" : "#E6E4DE"}
          items={[
            { label: "Work", ariaLabel: "Navigate to Work section", link: "#work" },
            { label: "About", ariaLabel: "Navigate to About section", link: "#about" },
            { label: "Skills", ariaLabel: "Navigate to Skills section", link: "#skills" },
            { label: "Contact", ariaLabel: "Navigate to Contact section", link: "#contact" }
          ]}
          socialItems={[
            { label: "GitHub", link: "https://github.com/harshitpandya-cg", external: true },
            { label: "LinkedIn", link: "https://www.linkedin.com/in/harshitpandya2911/", external: true },
            { label: "Email", link: "mailto:harshitpandya073@gmail.com", external: false }
          ]}
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>harshitpandya073@gmail.com</span>
              <span>Gandhinagar · {currentTime} IST</span>
            </div>
          }
          onItemClick={(item, e, close) => {
            e.preventDefault();
            close();
            setTimeout(() => {
              smoothScrollTo(item.link, { offset: -70 });
              if (window.history?.replaceState) {
                window.history.replaceState(null, "", item.link);
              }
            }, 330);
          }}
          onMenuOpen={() => {
            setMenuOpen(true);
            window.lenis?.stop();
            document.documentElement.setAttribute("data-menu-open", "true");
          }}
          onMenuClose={() => {
            setMenuOpen(false);
            window.lenis?.start();
            document.documentElement.removeAttribute("data-menu-open");
          }}
        />
      </Suspense>
    </>
  );
};

export default React.memo(Navbar);
