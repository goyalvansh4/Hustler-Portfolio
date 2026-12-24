import { motion, type Variants } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Hand-drawn service icons. Strokes draw themselves in when the parent
   card reveals ("show"), and redraw when the card is hovered or tapped
   ("hover") — the variant labels propagate down from the card, so the
   icons need no state of their own. */

const draw = (i: number): Variants => ({
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 1.1, delay: 0.25 + i * 0.12, ease: EASE }, opacity: { duration: 0.2, delay: 0.25 + i * 0.12 } },
  },
  hover: {
    pathLength: [0, 1],
    opacity: 1,
    transition: { pathLength: { duration: 0.8, delay: i * 0.08, ease: EASE } },
  },
});

const blink: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { delay: 0.9 } },
  hover: { opacity: [1, 0.2, 1, 0.2, 1], transition: { duration: 0.9 } },
};

const Svg = ({ children, size = 20 }: { children: React.ReactNode; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

export const AppIcon = () => (
  <Svg>
    <motion.rect x="3" y="4" width="18" height="16" rx="2.5" variants={draw(0)} />
    <motion.path d="M3 9h18" variants={draw(1)} />
    <motion.circle cx="6" cy="6.5" r="0.6" fill="currentColor" variants={blink} />
    <motion.circle cx="8.3" cy="6.5" r="0.6" fill="currentColor" variants={blink} />
    <motion.path d="M7 13h6M7 16h10" variants={draw(2)} />
  </Svg>
);

export const BagIcon = () => (
  <Svg>
    <motion.path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" variants={draw(0)} />
    <motion.path d="M9 8V6.5a3 3 0 0 1 6 0V8" variants={draw(1)} />
    <motion.path d="M9.5 12.5a2.5 2.5 0 0 0 5 0" variants={draw(2)} />
  </Svg>
);

export const GlobeIcon = () => (
  <Svg>
    <motion.circle cx="12" cy="12" r="9" variants={draw(0)} />
    <motion.path d="M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" variants={draw(1)} />
    <motion.path d="M3.5 9h17M3.5 15h17" variants={draw(2)} />
  </Svg>
);

export const ServerIcon = () => (
  <Svg>
    <motion.rect x="4" y="4" width="16" height="6.5" rx="1.5" variants={draw(0)} />
    <motion.rect x="4" y="13.5" width="16" height="6.5" rx="1.5" variants={draw(1)} />
    <motion.path d="M11 7.25h5.5M11 16.75h5.5" variants={draw(2)} />
    <motion.circle cx="7.5" cy="7.25" r="0.8" fill="currentColor" variants={blink} />
    <motion.circle cx="7.5" cy="16.75" r="0.8" fill="currentColor" variants={blink} />
  </Svg>
);
