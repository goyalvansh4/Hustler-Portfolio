import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { LocalTimeInline } from "./LocalTime";

/* Boot sequence — reads like a real build log, resolves in order.
   Each step is a genuine part of what he actually works on. */
const BOOT_STEPS = [
  { at: 0,  label: "Initialising workspace",   detail: "vansh.dev" },
  { at: 22, label: "Loading design tokens",    detail: "react · typescript" },
  { at: 44, label: "Connecting services",      detail: "nest · graphql · kafka" },
  { at: 66, label: "Indexing projects",        detail: "12 live" },
  { at: 86, label: "Warming the interface",    detail: "almost there" },
  { at: 99, label: "Ready",                    detail: "let's go" },
];

/* WebP: ~12KB each vs ~480KB as PNG. Same art, 97% less transfer. */
const AVATAR_FRAMES = ["/avatar/stand.webp", "/avatar/code.webp"];

/* What's waiting on the other side. Naming the chapters before the page
   loads turns a wait into an itinerary — you know what you're getting. */
const ITINERARY = [
  "The story so far",
  "Where I've shipped",
  "Things I've built",
  "How I build",
];

export const WelcomeGate = ({ onEnter }: { onEnter: () => void }) => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [phase, setPhase] = useState<"welcome" | "loading" | "handoff">("welcome");
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [frame, setFrame] = useState(0);

  /* Avatar crossfade — slow enough to feel ambient, not flickery */
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(
      () => setFrame((f) => (f + 1) % AVATAR_FRAMES.length),
      2600
    );
    return () => clearInterval(id);
  }, [reduce]);

  /* Preload every frame up front. Without this the browser only starts
     fetching the next frame the instant React swaps to it, so the
     crossfade lands on an undecoded image — a visible flash/flicker
     right at the swap, not a fade. */
  useEffect(() => {
    AVATAR_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  /* Pointer spotlight — desktop only, RAF-throttled */
  const spotRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pos = useRef({ x: -999, y: -999 });

  const onMove = useCallback((e: MouseEvent) => {
    pos.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${pos.current.x - 280}px, ${pos.current.y - 280}px, 0)`;
      }
      rafRef.current = null;
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [onMove]);

  /* Lock scroll while the gate owns the screen */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const enter = useCallback(() => {
    setPhase("loading");
    const start = performance.now();
    const duration = reduce ? 600 : 2600;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      /* easeInOutCubic — starts eager, settles smoothly. A linear bar
         reads as fake; this reads as work being done. */
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(Math.round(eased * 100));
      if (t < 1) { requestAnimationFrame(tick); return; }

      /* Third beat: hold on the itinerary so the transition lands as a
         handoff rather than a jump cut. Short enough not to annoy. */
      setTimeout(() => {
        setPhase("handoff");
        setTimeout(() => { setLeaving(true); setTimeout(onEnter, 640); }, reduce ? 400 : 1500);
      }, 300);
    };
    requestAnimationFrame(tick);
  }, [onEnter, reduce]);

  /* Enter/Space triggers the primary action — keyboard users first */
  useEffect(() => {
    if (phase !== "welcome") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, enter]);

  const activeStep = [...BOOT_STEPS].reverse().find((s) => progress >= s.at) ?? BOOT_STEPS[0];
  const activeIdx = BOOT_STEPS.indexOf(activeStep);

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          exit={{ opacity: 0, filter: "blur(12px)", scale: 1.03 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[200] overflow-hidden"
          style={{ background: "hsl(222 26% 4%)" }}
        >
          {/* ---------- Ambient layers ---------- */}
          <div className="absolute inset-0 dot-bg opacity-70 pointer-events-none" />
          <div className="noise" />

          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 100% 80% at 50% 45%, transparent 30%, hsl(222 26% 4% / 0.6) 70%, hsl(222 26% 4% / 0.92) 100%)",
            }}
          />

          <motion.div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[680px] rounded-full blur-[150px] pointer-events-none"
            style={{ background: "hsl(38 94% 58% / 0.09)" }}
            animate={reduce ? {} : { opacity: [0.6, 1, 0.6], scale: [1, 1.07, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
          <div
            className="absolute -bottom-40 -left-32 w-[520px] h-[520px] rounded-full blur-[150px] pointer-events-none"
            style={{ background: "hsl(214 60% 62% / 0.07)" }}
          />

          {/* Desktop pointer spotlight */}
          <div
            ref={spotRef}
            className="absolute top-0 left-0 w-[560px] h-[560px] rounded-full pointer-events-none hidden md:block"
            style={{
              background: "radial-gradient(circle, hsl(38 94% 58% / 0.07) 0%, transparent 65%)",
              willChange: "transform",
              transition: "transform 120ms var(--ease-out)",
            }}
          />

          {/* Avatar — anchored to the same max-width as the content, so on wide
              screens it stays beside the text instead of drifting to the bezel. */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="relative mx-auto h-full w-full max-w-[78rem]">
              {/* No `mode="wait"` — that sequences exit-then-enter, leaving a
                  gap where neither frame is visible (the flicker). Both
                  frames render as absolutely-positioned siblings and cross
                  fade in place instead. */}
              <AnimatePresence>
                {AVATAR_FRAMES.map((src, i) =>
                  i === frame ? (
                    <motion.img
                      key={src}
                      src={src}
                      alt=""
                      aria-hidden
                      loading="eager"
                      decoding="async"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.16 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.1, ease: "easeInOut" }}
                      className="absolute right-[-10%] bottom-0 h-[54vh] w-auto object-contain select-none
                                 sm:right-[-2%] sm:h-[64vh] md:right-[2%] md:bottom-[-2%] md:h-[74vh]"
                      style={{
                        filter: "blur(0.5px) grayscale(0.35)",
                        maskImage: "radial-gradient(ellipse 80% 85% at 55% 50%, black 20%, transparent 72%)",
                        WebkitMaskImage: "radial-gradient(ellipse 80% 85% at 55% 50%, black 20%, transparent 72%)",
                      }}
                    />
                  ) : null
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ---------- Content ---------- */}
          <div className="relative z-10 h-full flex flex-col">

            {/* Top rail — wordmark + skip. Skip is tertiary on purpose:
                it exists, but it never competes with the main action. */}
            <div className="shell flex items-center justify-between pt-6 sm:pt-8">
              <motion.span
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="font-mono text-sm font-semibold tracking-tight"
              >
                <span className="text-gradient">vansh</span>
                <span className="text-muted-foreground/50">.dev</span>
              </motion.span>

              <AnimatePresence>
                {phase === "welcome" && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.9 }}
                    onClick={() => navigate("/404")}
                    className="font-mono text-[11px] tracking-[0.14em] uppercase text-muted-foreground/60
                               hover:text-muted-foreground transition-colors px-3 py-2 -mr-3"
                  >
                    Skip
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Centre stage */}
            <div className="shell flex-1 flex items-center">
              <div className="w-full max-w-[27rem] sm:max-w-[32rem]">
                <AnimatePresence mode="wait">

                  {/* ============ BEAT 1 — Identity ============ */}
                  {phase === "welcome" && (
                    <motion.div
                      key="welcome"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                      transition={{ duration: 0.32 }}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="pill-live"
                      >
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-70" />
                          <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
                        </span>
                        Portfolio · 2026
                      </motion.div>

                      <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-7 t-6 font-black leading-[0.95]"
                      >
                        Full stack,
                        <br />
                        <span className="text-gradient">end to end.</span>
                      </motion.h1>

                      <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-5 text-[15px] sm:text-base text-muted-foreground leading-relaxed max-w-[26rem]"
                      >
                        I'm <span className="text-foreground font-semibold">Vansh Gupta</span> — I build
                        products end to end, from the interface down to the database and the
                        services in between.
                      </motion.p>

                      {/* Three quick proof points — sets expectation before entry */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.55 }}
                        className="mt-7 flex flex-wrap gap-x-6 gap-y-3"
                      >
                        {[
                          ["12+", "live services"],
                          ["2+", "yrs in production"],
                          ["6", "chapters ahead"],
                        ].map(([v, l], i) => (
                          <motion.div
                            key={l}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, delay: 0.6 + i * 0.08 }}
                          >
                            <p className="font-mono text-lg font-bold text-primary tnum leading-none">{v}</p>
                            <p className="mt-1 text-[11px] text-muted-foreground/70 tracking-wide">{l}</p>
                          </motion.div>
                        ))}
                      </motion.div>

                      {/* Single primary CTA. One decision, no ambiguity. */}
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-10"
                      >
                        <button onClick={enter} className="btn btn-primary btn-lg w-full sm:w-auto">
                          Start the tour
                          <ArrowRight size={16} className="arrow" />
                        </button>

                        <p className="mt-4 font-mono text-[11px] text-muted-foreground/45">
                          or press{" "}
                          <kbd className="px-1.5 py-0.5 rounded border border-border-strong bg-surface-3/60 text-muted-foreground/70">
                            enter
                          </kbd>
                        </p>
                      </motion.div>
                    </motion.div>
                  )}

                  {/* ============ BEAT 2 — Boot sequence ============ */}
                  {phase === "loading" && (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="flex items-baseline gap-4">
                        <p className="font-mono t-6 font-black text-gradient tnum leading-none">
                          {String(progress).padStart(2, "0")}
                        </p>
                        <span className="font-mono text-xl text-muted-foreground/40">%</span>
                      </div>

                      {/* Progress bar with a travelling highlight */}
                      <div className="mt-8 relative h-[3px] w-full rounded-full bg-border-subtle overflow-hidden">
                        <motion.div
                          className="absolute inset-y-0 left-0 rounded-full bg-gradient-primary"
                          style={{ width: `${progress}%` }}
                          transition={{ ease: "linear" }}
                        />
                        <motion.div
                          className="absolute inset-y-0 w-16 rounded-full"
                          style={{
                            left: `${progress}%`,
                            background: "linear-gradient(90deg, hsl(40 96% 68% / 0.8), transparent)",
                            transform: "translateX(-100%)",
                          }}
                        />
                      </div>

                      {/* Step list — resolved steps stay visible with a check.
                          Showing history, not just a spinner, makes the wait
                          feel like progress instead of latency. */}
                      <ul className="mt-8 space-y-2.5">
                        {BOOT_STEPS.map((s, i) => {
                          const done = i < activeIdx;
                          const current = i === activeIdx;
                          if (i > activeIdx) return null;
                          return (
                            <motion.li
                              key={s.label}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: done ? 0.45 : 1, x: 0 }}
                              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                              className="flex items-center gap-3 font-mono text-xs"
                            >
                              <span className="w-3.5 shrink-0 flex items-center justify-center">
                                {done ? (
                                  <Check size={11} className="text-primary" strokeWidth={3} />
                                ) : (
                                  <motion.span
                                    className="h-1.5 w-1.5 rounded-full bg-primary"
                                    animate={reduce ? {} : { opacity: [1, 0.3, 1] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                  />
                                )}
                              </span>
                              <span className={current ? "text-foreground" : "text-muted-foreground"}>
                                {s.label}
                              </span>
                              <span className="ml-auto text-muted-foreground/40 truncate">{s.detail}</span>
                            </motion.li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}

                  {/* ============ BEAT 3 — Handoff ============
                      The moment before release. Confirms the work is done,
                      then names what's coming so entry feels intentional. */}
                  {phase === "handoff" && (
                    <motion.div
                      key="handoff"
                      initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <motion.div
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, ease: [0.34, 1.4, 0.64, 1] }}
                        className="inline-grid h-11 w-11 place-items-center rounded-full bg-gradient-primary shadow-glow-primary-lg"
                      >
                        <Check size={20} className="text-primary-foreground" strokeWidth={3} />
                      </motion.div>

                      <motion.h2
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-6 t-4 font-black leading-[1.05]"
                      >
                        Hold tight —
                        <br />
                        <span className="text-gradient">you're going in.</span>
                      </motion.h2>

                      {/* Itinerary — each line lands in sequence, so the wait
                          reads as a countdown rather than dead air. */}
                      <ul className="mt-7 space-y-2">
                        {ITINERARY.map((label, i) => (
                          <motion.li
                            key={label}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.35, delay: 0.28 + i * 0.11, ease: [0.16, 1, 0.3, 1] }}
                            className="flex items-center gap-3 font-mono text-xs text-muted-foreground"
                          >
                            <span className="text-primary/50 tnum">
                              {String(i + 2).padStart(2, "0")}
                            </span>
                            <span className="h-px w-4 bg-primary/25" />
                            {label}
                          </motion.li>
                        ))}
                      </ul>

                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: reduce ? 0.3 : 1.4, ease: "linear" }}
                        className="mt-9 h-[2px] origin-left rounded-full bg-gradient-primary"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom rail */}
            <div className="shell pb-7 sm:pb-9">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1 }}
                className="flex items-center justify-between font-mono text-[11px] text-muted-foreground/40"
              >
                <span>Roorkee, India</span>
                <span className="hidden sm:inline">Full Stack Engineer · Digital Umbrella</span>
                <LocalTimeInline />
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
