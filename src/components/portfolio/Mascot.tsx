import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MOODS, type Mood } from "@/lib/mascot";

/* The assistant *reacts* instead of just printing text. */
/* Circular face crop of the standing render — the launcher and the small
   avatar beside each answer. Face sits at ~51% / 24% of the image. */
export const MascotFace = ({ size = 40, className }: { size?: number; className?: string }) => (
  <span
    className={cn("relative block shrink-0 overflow-hidden rounded-full bg-surface-2", className)}
    style={{ height: size, width: size }}
    aria-hidden
  >
    <img
      src="/avatar/stand.webp"
      alt=""
      draggable={false}
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: "51% 22%", transform: "scale(2.6)", transformOrigin: "51% 22%" }}
    />
  </span>
);

/* Mood tile — cross-fades between scenes. While thinking, an amber ring
   sweeps around it so the wait reads as work, not lag. */
export const MascotScene = ({ mood, className }: { mood: Mood; className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative block overflow-hidden rounded-xl bg-surface-2", className)} aria-hidden>
      <AnimatePresence initial={false}>
        <motion.img
          key={mood}
          src={MOODS[mood].src}
          alt=""
          draggable={false}
          initial={{ opacity: 0, scale: MOODS[mood].zoom * 1.08 }}
          animate={{ opacity: 1, scale: MOODS[mood].zoom }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: MOODS[mood].pos, transformOrigin: MOODS[mood].pos, filter: "brightness(1.15)" }}
        />
      </AnimatePresence>
      {mood === "thinking" && (
        <motion.span
          className="absolute inset-0 rounded-xl ring-2 ring-inset ring-primary"
          initial={{ opacity: 0.35 }}
          animate={reduce ? { opacity: 1 } : { opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </span>
  );
};
