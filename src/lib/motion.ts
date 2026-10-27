import type { Transition, Variants } from "framer-motion";

/* One motion language for the whole site. Every section reveals with the
   same curve, distance and rhythm — that consistency is what reads as
   "smooth" rather than any single animation being fancy. */

export const EASE = [0.22, 1, 0.36, 1] as const;

export const spring: Transition = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 };

/* Parent: orchestrates only. Children carry the actual motion. */
export const stagger = (each = 0.08, delay = 0.04): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
});

/* Short travel + a touch of blur. A long slide reads as "loading in";
   14px with blur clearing reads as content settling into focus. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.9, ease: EASE } },
};

/* Spread onto any motion element that should reveal on scroll. */
export const reveal = {
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, amount: 0.15 },
} as const;
