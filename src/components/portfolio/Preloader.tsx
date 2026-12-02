import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform, animate } from "framer-motion";

/* "Lost in the digital jungle" — the loader that plays after the visitor
   picks a view. A ring of text spins around a 0→100 counter; the ring
   starts dim and fills with the brand gradient letter by letter as the
   count climbs, then the whole thing collapses into the centre to
   reveal the page.

   Progress is half real, half theatre: it runs on a timer but holds at
   92% until the window has loaded and fonts are ready, so the reveal
   never lands on a half-painted page. */

/* Said once, big and bright — repeating it made it too small to read. */
const RING_TEXT = "LOST IN THE DIGITAL JUNGLE ✦ ";

/* SVG geometry (viewBox 400×400). */
const C = 200;
const R_TEXT = 162;
const R_ARC = 120;
const R_DASH = 104;
const CIRC_TEXT = 2 * Math.PI * R_TEXT;
const CIRC_ARC = 2 * Math.PI * R_ARC;
const CIRC_MASK = 2 * Math.PI * (R_TEXT + 8);
/* Circle path starting at 12 o'clock, clockwise — so text, mask and arc
   all begin at the top. */
const ringPath = (r: number) => `M ${C} ${C - r} a ${r} ${r} 0 1 1 0 ${2 * r} a ${r} ${r} 0 1 1 0 ${-2 * r}`;

const DURATION = 2600; // ms for the timed part of the climb
const HOLD_AT = 92;

/* Fireflies — fixed pseudo-random spots so renders are stable. */
const FIREFLIES = Array.from({ length: 22 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 9301 + n * 49297) * 233280;
    return x - Math.floor(x);
  };
  return { x: r(1) * 100, y: r(2) * 100, s: 2 + r(3) * 3, d: 3 + r(4) * 4, delay: r(5) * 3, dx: (r(6) - 0.5) * 60, dy: (r(7) - 0.5) * 60 };
});

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const RING_FONT = { fontSize: 30, fontWeight: 800, fontFamily: "Inter, system-ui, sans-serif" } as const;

export const Preloader = ({ onDone, destination }: { onDone: () => void; destination?: string }) => {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  const counter = useTransform(progress, (v) => Math.round(v));
  const arcOffset = useTransform(progress, (v) => CIRC_ARC * (1 - v / 100));
  const fillOffset = useTransform(progress, (v) => CIRC_MASK * (1 - v / 100));
  const headRotate = useTransform(progress, (v) => (v / 100) * 360);
  const barWidth = useTransform(progress, (v) => `${v}%`);

  useEffect(() => progress.on("change", (v) => setPct(Math.round(v))), [progress]);

  /* Drive the climb. */
  useEffect(() => {
    let ready = document.readyState === "complete";
    let fontsReady = false;
    const onLoad = () => { ready = true; };
    window.addEventListener("load", onLoad);
    (document.fonts?.ready ?? Promise.resolve()).then(() => { fontsReady = true; });
    /* Never get stuck if a resource hangs. */
    const failsafe = setTimeout(() => { ready = true; fontsReady = true; }, 6000);

    const total = reduce ? 700 : DURATION;
    const start = performance.now();
    let raf = 0;
    let finishing = false;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      const timed = easeInOut(t) * 100;
      const canFinish = ready && fontsReady;
      if (!canFinish) {
        progress.set(Math.min(timed, HOLD_AT));
      } else if (t < 1) {
        progress.set(timed);
      } else if (!finishing) {
        finishing = true;
        animate(progress, 100, {
          duration: progress.get() >= 99.5 ? 0 : 0.35,
          ease: "easeOut",
          onComplete: () => setDone(true),
        });
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
      window.removeEventListener("load", onLoad);
    };
  }, [progress, reduce]);

  /* A beat at 100% so it registers, then lift. */
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(onDone, reduce ? 150 : 600);
    return () => clearTimeout(t);
  }, [done, onDone, reduce]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const chars = useMemo(() => Array.from(RING_TEXT), []);

  return (
    <motion.div
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="fixed inset-0 z-[199] flex flex-col items-center justify-center overflow-hidden bg-background px-5"
      style={{ clipPath: "circle(150% at 50% 50%)" }}
      exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 50% 50%)" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      {/* Backdrop: grid, breathing glow, fireflies. */}
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
      <motion.div
        className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.12] blur-[120px] pointer-events-none"
        animate={reduce ? {} : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      {!reduce &&
        FIREFLIES.map((f, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-primary-glow pointer-events-none"
            style={{ left: `${f.x}%`, top: `${f.y}%`, width: f.s, height: f.s, boxShadow: "0 0 10px 2px hsl(var(--primary) / 0.6)" }}
            animate={{ opacity: [0, 1, 0], x: [0, f.dx], y: [0, f.dy] }}
            transition={{ duration: f.d, delay: f.delay, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
          />
        ))}

      <p className="absolute left-5 top-5 sm:left-8 sm:top-7 font-mono text-sm font-semibold">
        <span className="text-gradient">vansh</span>
        <span className="text-muted-faint">.dev</span>
      </p>

      {/* The loader. Everything is sized off the wrapper so it scales. */}
      <motion.div
        className="relative aspect-square w-[min(72vw,300px)]"
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
        animate={done && !reduce ? { opacity: 1, scale: 1.06 } : { opacity: 1, scale: 1 }}
        transition={{ duration: done ? 0.5 : 1, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Only the rings spin in — the counter in the middle never rotates. */}
        <motion.svg
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
          initial={reduce ? false : { rotate: -90 }}
          animate={{ rotate: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <defs>
            <linearGradient id="pl-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(42 98% 70%)" />
              <stop offset="55%" stopColor="hsl(38 94% 58%)" />
              <stop offset="100%" stopColor="hsl(18 85% 60%)" />
            </linearGradient>
            <filter id="pl-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* Soft halo behind the lit letters, kept faint so the
                letterforms themselves stay crisp. */}
            <filter id="pl-halo" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="hsl(38 94% 58%)" floodOpacity="0.35" />
            </filter>
            <path id="pl-ring" d={ringPath(R_TEXT)} fill="none" />
            {/* Reveals the bright text clockwise from 12 o'clock. */}
            <mask id="pl-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400">
              <motion.circle
                cx={C}
                cy={C}
                r={R_TEXT + 8}
                fill="none"
                stroke="white"
                strokeWidth={60}
                strokeDasharray={CIRC_MASK}
                style={{ strokeDashoffset: fillOffset }}
                transform={`rotate(-90 ${C} ${C})`}
              />
            </mask>
          </defs>

          {/* Spinning text ring: a readable base layer, and a gradient
              layer masked in by progress. Both spin together. */}
          <motion.g
            style={{ originX: "50%", originY: "50%", transformBox: "view-box" }}
            animate={reduce ? {} : { rotate: 360 }}
            transition={{ duration: done ? 8 : 24, repeat: Infinity, ease: "linear" }}
          >
            <text {...RING_FONT} fill="hsl(0 0% 100%)">
              <textPath href="#pl-ring" textLength={CIRC_TEXT - 6} lengthAdjust="spacing">
                {chars.map((ch, i) => (
                  <motion.tspan
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: reduce ? 0 : 0.15 + i * 0.03, duration: 0.3 }}
                  >
                    {ch}
                  </motion.tspan>
                ))}
              </textPath>
            </text>
            <g mask="url(#pl-fill)">
              <text {...RING_FONT} fill="url(#pl-grad)" filter="url(#pl-halo)">
                <textPath href="#pl-ring" textLength={CIRC_TEXT - 6} lengthAdjust="spacing">
                  {RING_TEXT}
                </textPath>
              </text>
            </g>
          </motion.g>

          {/* Progress track + arc + glowing head. */}
          <circle cx={C} cy={C} r={R_ARC} fill="none" stroke="hsl(var(--foreground) / 0.1)" strokeWidth={3} />
          <motion.circle
            cx={C}
            cy={C}
            r={R_ARC}
            fill="none"
            stroke="url(#pl-grad)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={CIRC_ARC}
            style={{ strokeDashoffset: arcOffset }}
            transform={`rotate(-90 ${C} ${C})`}
            filter="url(#pl-glow)"
          />
          <motion.g style={{ rotate: headRotate, originX: "50%", originY: "50%", transformBox: "view-box" }}>
            <circle cx={C} cy={C - R_ARC} r={6} fill="hsl(42 98% 72%)" filter="url(#pl-glow)" />
            <motion.circle
              cx={C}
              cy={C - R_ARC}
              r={12}
              fill="none"
              stroke="hsl(42 98% 72% / 0.5)"
              strokeWidth={1.5}
              animate={reduce ? {} : { r: [8, 16], opacity: [0.8, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
            />
          </motion.g>

          {/* Inner counter-rotating tick ring. */}
          <motion.circle
            cx={C}
            cy={C}
            r={R_DASH}
            fill="none"
            stroke="hsl(var(--primary) / 0.35)"
            strokeWidth={1.5}
            strokeDasharray="2 10"
            style={{ originX: "50%", originY: "50%", transformBox: "view-box" }}
            animate={reduce ? {} : { rotate: -360 }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          />
        </motion.svg>

        {/* Centre: the counter + "Loading…". */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex items-start font-black leading-none tracking-tight tabular-nums">
            <motion.span className="text-gradient text-[clamp(2.6rem,12vw,3.6rem)]">{counter}</motion.span>
            <span className="mt-1 text-[clamp(0.9rem,3.5vw,1.15rem)] font-bold text-muted-foreground">%</span>
          </div>
          <div className="mt-2 flex h-4 items-center font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            {done ? (
              <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-primary">
                Ready ✦
              </motion.span>
            ) : (
              <>
                <span>Loading</span>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    animate={reduce ? {} : { opacity: [0.15, 1, 0.15] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                    className="-ml-[0.2em]"
                  >
                    .
                  </motion.span>
                ))}
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Below the ring: a thin linear bar and where we're headed. */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative mt-10 flex w-[min(72vw,260px)] flex-col items-center gap-3"
      >
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-foreground/10">
          <motion.div className="h-full rounded-full" style={{ width: barWidth, background: "var(--gradient-primary)" }} />
        </div>
        <div className="flex w-full justify-between font-mono text-[11px] tabular-nums text-muted-faint">
          <span>0%</span>
          {destination && (
            <span className="text-muted-foreground">
              → <span className="font-semibold text-foreground">{destination}</span>
            </span>
          )}
          <span>100%</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
