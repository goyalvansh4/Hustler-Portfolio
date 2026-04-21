import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const FRAMES = [
  { src: "/avatar/skate.png",  label: "Skating in"  },
  { src: "/avatar/stand.png",  label: "Showing up"  },
  { src: "/avatar/walk.png",   label: "Walking up"  },
  { src: "/avatar/code.png",   label: "Shipping"    },
];

const DURATION = 2800; // ms per frame

const variants = {
  enter: (d: number) => ({ x: d > 0 ? "55%" : "-55%", opacity: 0, scale: 0.86 }),
  center: { x: 0, opacity: 1, scale: 1,
    transition: { type: "spring" as const, stiffness: 210, damping: 26 } },
  exit: (d: number) => ({ x: d > 0 ? "-55%" : "55%", opacity: 0, scale: 0.86,
    transition: { duration: 0.22, ease: "easeIn" as const } }),
};

export const AvatarAnimation = () => {
  const [[active, dir], setPage] = useState([0, 1]);
  const [paused, setPaused]      = useState(false);
  const stageRef                 = useRef<HTMLDivElement>(null);

  /* Mouse tilt */
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const sX   = useSpring(rawX, { stiffness: 100, damping: 22 });
  const sY   = useSpring(rawY, { stiffness: 100, damping: 22 });
  const rotX = useTransform(sY, [-100, 100], [10, -10]);
  const rotY = useTransform(sX, [-100, 100], [-10, 10]);

  const onMove = (e: React.MouseEvent) => {
    if (!stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    rawX.set(e.clientX - r.left  - r.width  / 2);
    rawY.set(e.clientY - r.top   - r.height / 2);
  };
  const onLeave = () => { rawX.set(0); rawY.set(0); };

  const go = (d: number) =>
    setPage(([cur]) => [(cur + d + FRAMES.length) % FRAMES.length, d]);

  /* Auto-advance */
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => go(1), DURATION);
    return () => clearInterval(t);
  }, [paused, active]);               // reset timer on each frame change

  return (
    <div
      className="flex flex-col items-center gap-4 w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); onLeave(); }}
      style={{ perspective: "1000px" }}
    >
      {/* Stage */}
      <motion.div
        ref={stageRef}
        onMouseMove={onMove}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
        className="relative w-full max-w-[300px] sm:max-w-[340px] md:max-w-[390px] aspect-square"
      >
        {/* Ambient glow behind card */}
        <motion.div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 rounded-full blur-2xl pointer-events-none"
          animate={{ opacity: [0.3, 0.65, 0.3] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: "hsl(36 96% 56% / 0.5)" }}
        />

        {/* Glassmorphism card */}
        <div
          className="absolute inset-0 rounded-3xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, hsl(222 24% 10% / 0.85) 0%, hsl(222 22% 7% / 0.95) 100%)",
            backdropFilter: "blur(12px)",
            border: "1px solid hsl(36 96% 56% / 0.18)",
            boxShadow: "inset 0 1px 0 hsl(36 96% 80% / 0.08), 0 24px 48px hsl(222 24% 2% / 0.5)",
          }}
        >
          {/* Subtle top-left colour wash */}
          <div
            className="absolute -top-12 -left-12 w-40 h-40 rounded-full blur-3xl pointer-events-none"
            style={{ background: "hsl(220 50% 62% / 0.18)" }}
          />
          <div
            className="absolute -bottom-10 -right-10 w-36 h-36 rounded-full blur-3xl pointer-events-none"
            style={{ background: "hsl(36 96% 56% / 0.14)" }}
          />

          <AnimatePresence mode="wait" custom={dir}>
            <motion.img
              key={active}
              src={FRAMES[active].src}
              alt={FRAMES[active].label}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 w-full h-full object-cover select-none"
              draggable={false}
            />
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Frame label */}
      <AnimatePresence mode="wait">
        <motion.p
          key={active}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.18 }}
          className="text-[11px] font-mono text-primary/60 tracking-[0.18em] uppercase"
        >
          {FRAMES[active].label}
        </motion.p>
      </AnimatePresence>

      {/* Progress bar — resets via key on each frame change */}
      <div className="w-40 h-px bg-border/60 rounded-full overflow-hidden">
        <motion.div
          key={active}
          className="h-full bg-primary/70 rounded-full origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: paused ? undefined : 1 }}
          transition={{ duration: DURATION / 1000, ease: "linear" }}
        />
      </div>

      {/* Dot indicators */}
      <div className="flex gap-1.5 items-center">
        {FRAMES.map((_, i) => (
          <motion.button
            key={i}
            onClick={() => setPage([i, i > active ? 1 : -1])}
            animate={{
              width:           i === active ? 20 : 6,
              backgroundColor: i === active
                ? "hsl(36 96% 56%)"
                : "hsl(36 96% 56% / 0.22)",
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="h-1.5 rounded-full cursor-pointer"
            aria-label={FRAMES[i].label}
          />
        ))}
      </div>
    </div>
  );
};
