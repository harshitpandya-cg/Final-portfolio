import React, { useState } from 'react';
import { motion } from 'framer-motion';

const ROWS = [
  [
    { id: 'ESC', label: 'ESC', sub: 'SYS', accent: true, w: 'w-11' },
    { id: '01', label: '01', sub: '2ND', slide: 0, w: 'w-11' },
    { id: '02', label: '02', sub: '7TH', slide: 1, w: 'w-11' },
    { id: '03', label: '03', sub: '10+', slide: 2, w: 'w-11' },
    { id: 'DEL', label: 'DEL', sub: 'CLR', w: 'w-11' },
  ],
  [
    { id: 'TAB', label: 'TAB', sub: 'NAV', w: 'w-14' },
    { id: 'Q', label: 'R', sub: 'REACT', w: 'w-11' },
    { id: 'W', label: 'N', sub: 'NODE', w: 'w-11' },
    { id: 'E', label: 'T', sub: 'TS', w: 'w-11' },
    { id: 'RUN', label: '</>', sub: 'DEV', accent: true, w: 'w-14' },
  ],
  [
    { id: 'CTRL', label: 'CTRL', sub: 'MOD', w: 'w-16' },
    { id: 'SPACE', label: 'SPACE', sub: 'NEXT', action: 'next', w: 'w-28' },
    { id: 'ENTER', label: '↵', sub: 'EXEC', accent: true, action: 'next', w: 'w-16' },
  ],
];

const Keyboard3D = ({ activeSlide = 0, onSelectSlide, onNextSlide }) => {
  const [pressedKey, setPressedKey] = useState(null);
  const [lastAction, setLastAction] = useState('READY // HOVER OR CLICK');

  const handleKeyPress = (key) => {
    setPressedKey(key.id);
    setLastAction(`KEY_${key.id} // ${key.sub}`);
    if (typeof key.slide === 'number' && onSelectSlide) {
      onSelectSlide(key.slide);
    } else if (key.action === 'next' && onNextSlide) {
      onNextSlide();
    }
    setTimeout(() => setPressedKey(null), 180);
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none py-4"
      style={{ perspective: '1100px' }}
    >
      {/* Subtle Coral Underglow */}
      <div className="pointer-events-none absolute w-64 h-40 rounded-full bg-[#F0552D]/12 blur-3xl" />

      {/* 3D Tilted Mechanical Keyboard Chassis */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ rotateX: 22, rotateZ: -10, scale: 1.02 }}
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(26deg) rotateZ(-13deg)',
        }}
        className="relative rounded-2xl bg-gradient-to-b from-[#1E1E19] to-[#11110D] p-3.5 border border-[#8A8880]/30 border-b-[8px] border-b-[#070705] shadow-[0_28px_60px_rgba(0,0,0,0.75)] transition-transform duration-500 ease-out"
      >
        {/* Top Aluminum Bezel & Mini OLED Status Strip */}
        <div className="flex items-center justify-between mb-2.5 px-1.5 py-1 rounded-md bg-[#0B0B08] border border-[#8A8880]/20">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F0552D] animate-pulse" />
            <span className="font-mono text-[9px] tracking-[0.18em] text-[#8A8880]">
              HP-MK65 // MECH
            </span>
          </div>
          <span className="font-mono text-[9px] tracking-[0.12em] text-[#F0552D] truncate max-w-[130px]">
            {lastAction}
          </span>
        </div>

        {/* Recessed Keywell */}
        <div className="rounded-xl bg-[#090907] p-2.5 border border-black/80 shadow-inner space-y-2">
          {ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center justify-center gap-1.5">
              {row.map((key) => {
                const isSlideActive = typeof key.slide === 'number' && key.slide === activeSlide;
                const isPressed = pressedKey === key.id;

                return (
                  <motion.button
                    key={key.id}
                    type="button"
                    onClick={() => handleKeyPress(key)}
                    onMouseEnter={() => setLastAction(`HOVER // ${key.label} (${key.sub})`)}
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 3 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    className={`${key.w} h-11 rounded-lg flex flex-col items-center justify-center cursor-pointer transition-[border-color,box-shadow,background-color] duration-150 ${
                      isPressed ? 'translate-y-[3px]' : ''
                    } ${
                      key.accent || isSlideActive
                        ? 'bg-gradient-to-b from-[#F0552D] to-[#C83E1B] text-[#0B0B08] border border-[#FF7A56]/60 border-b-[4px] border-b-[#7E230C] shadow-[0_4px_12px_rgba(240,85,45,0.3)] hover:shadow-[0_6px_16px_rgba(240,85,45,0.45)]'
                        : 'bg-gradient-to-b from-[#262620] to-[#191915] text-[#E6E4DE] border border-[#8A8880]/25 border-b-[4px] border-b-[#0D0D0A] hover:border-[#F0552D]/60 hover:text-[#F0552D] shadow-[0_4px_10px_rgba(0,0,0,0.5)]'
                    }`}
                  >
                    <span className="font-mono text-[10px] font-bold leading-none">
                      {key.label}
                    </span>
                    <span
                      className={`font-mono text-[7px] tracking-wider mt-0.5 leading-none ${
                        key.accent || isSlideActive ? 'text-[#0B0B08]/75' : 'text-[#8A8880]'
                      }`}
                    >
                      {key.sub}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Keyboard3D;
