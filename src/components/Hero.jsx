import React, { useState, useEffect } from 'react';
import DesktopHero from './DesktopHero';
import MobileHero from './MobileHero';

const checkIsMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  // Mobile only when screen is narrow (< 900px) or touch-first tablet/phone (< 1024px with coarse pointer)
  const isNarrow = window.matchMedia('(max-width: 900px)').matches;
  const isTouchPhone = window.matchMedia('(pointer: coarse) and (max-width: 1024px)').matches;
  return isNarrow || isTouchPhone;
};

const Hero = () => {
  const [isMobile, setIsMobile] = useState(() => {
    return checkIsMobileDevice();
  });

  useEffect(() => {
    const check = () => {
      setIsMobile(checkIsMobileDevice());
    };
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  if (isMobile) {
    return <MobileHero />;
  }

  return <DesktopHero />;
};

export default React.memo(Hero);
