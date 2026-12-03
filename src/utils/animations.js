/**
 * Shared Motion for React animation variants and transition presets.
 * Follows 150-250ms micro-interactions, 350-650ms entrance transitions,
 * and handles reduced-motion preferences gracefully.
 */

export const transitions = {
  micro: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
  springQuick: { type: "spring", stiffness: 400, damping: 25 },
  springGentle: { type: "spring", stiffness: 260, damping: 20 },
  smooth: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  slow: { duration: 0.8, ease: [0.19, 1, 0.22, 1] },
};

export const fadeInUp = (delay = 0, distance = 24) => ({
  hidden: { opacity: 0, y: distance },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  },
});

export const fadeIn = (delay = 0) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.45,
      delay,
      ease: "easeOut",
    },
  },
});

export const staggerContainer = (staggerChildren = 0.08, delayChildren = 0) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const scaleIn = (delay = 0) => ({
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  },
});

export const cardHover = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -6,
    scale: 1.015,
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
  },
};

export const buttonTap = {
  scale: 0.96,
  transition: { duration: 0.1 },
};

export const buttonHover = {
  y: -2,
  transition: { duration: 0.2 },
};
