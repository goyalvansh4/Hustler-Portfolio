import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

const MESSAGES: [number, string][] = [
  [0,  "Booting dev environment..."],
  [20, "Loading coffee.exe ☕"],
  [45, "Compiling side projects..."],
  [65, "Deploying personality.ts..."],
  [82, "git push origin main..."],
  [96, "Ready to ship 🚀"],
];

const AVATAR_FRAMES = [
  "/avatar/stand.png",
  "/avatar/code.png",
];

const slideVariants = {
  enter: (d: number) => ({ opacity: 0, x: d > 0 ? 80 : -80 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  exit:  (d: number) => ({ opacity: 0, x: d > 0 ? -80 : 80, transition: { duration: 0.45, ease: "easeIn" as const } }),
};

export const WelcomeGate = ({ onEnter }: { onEnter: () => void }) => {
  const navigate                   = useNavigate();
  const [phase, setPhase]          = useState<"welcome" | "loading">("welcome");
  const [progress, setProgress]    = useState(0);
  const [leaving, setLeaving]      = useState(false);
  const [[imgIdx, imgDir], setImg] = useState([0, 1]);
  const [glitch, setGlitch]        = useState(false);

  /* Avatar cycling */
  useEffect(() => {
    const id = setInterval(() => {
      setImg(([cur]) => [(cur + 1) % AVATAR_FRAMES.length, 1]);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  /* Glitch scheduler — fires every 4–7.5s, lasts 280ms */
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      t = setTimeout(() => {
        setGlitch(true);
        setTimeout(() => setGlitch(false), 280);
        schedule();
      }, 4000 + Math.random() * 3500);
    };
    schedule();
    return () => clearTimeout(t);
  }, []);

  /* Mouse spotlight — RAF throttled */
  const spotRef  = useRef<HTMLDivElement>(null);
  const rafRef   = useRef<number | null>(null);
  const mousePos = useRef({ x: -999, y: -999 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mousePos.current = { x: e.clientX, y: e.clientY };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        if (spotRef.current) {
          spotRef.current.style.transform =
            `translate(${mousePos.current.x - 250}px, ${mousePos.current.y - 250}px)`;
        }
        rafRef.current = null;
      });
    }
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  const handleYes = () => {
    setPhase("loading");
    const start    = performance.now();
    const duration = 2800;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setProgress(Math.round(eased * 100));
      if (t < 1) requestAnimationFrame(tick);
      else setTimeout(() => { setLeaving(true); setTimeout(onEnter, 650); }, 350);
    };
    requestAnimationFrame(tick);
  };

  const msg = [...MESSAGES].reverse().find(([p]) => progress >= p)?.[1] ?? "";

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center px-6 overflow-hidden"
          style={{ background: "hsl(222 24% 5%)" }}
        >
          <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />

          {/* Uniform vignette */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: "radial-gradient(ellipse at 50% 50%, transparent 38%, hsl(222 24% 5% / 0.55) 72%, hsl(222 24% 5% / 0.85) 100%)"
          }} />

          {/* Ambient glows */}
          <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] rounded-full blur-[140px] pointer-events-none"
            style={{ background: "hsl(36 96% 56% / 0.07)" }} />
          <div className="absolute bottom-1/3 -right-40 w-[500px] h-[500px] rounded-full blur-[140px] pointer-events-none"
            style={{ background: "hsl(36 96% 56% / 0.07)" }} />

          {/* Mouse spotlight */}
          <div
            ref={spotRef}
            className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, hsl(36 96% 56% / 0.07) 0%, transparent 68%)",
              willChange: "transform",
              transition: "transform 0.08s ease-out",
            }}
          />

          {/* Auto-sliding avatar background — mobile only */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden md:hidden">
            <AnimatePresence mode="wait" custom={imgDir}>
              <motion.img
                key={imgIdx}
                src={AVATAR_FRAMES[imgIdx]}
                alt=""
                aria-hidden
                custom={imgDir}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute right-0 bottom-0 h-[70vh] w-auto object-contain select-none"
                style={{ opacity: 0.12, filter: "blur(1px)" }}
              />
            </AnimatePresence>
          </div>

          <div className="relative z-10 w-full max-w-[360px]">
            <AnimatePresence mode="wait">

              {phase === "welcome" && (
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center text-center gap-7"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 20 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/8"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-60" />
                      <span className="relative rounded-full h-2 w-2 bg-primary" />
                    </span>
                    <span className="text-[11px] font-mono text-primary tracking-[0.15em] uppercase">
                      Welcome
                    </span>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.5 }}
                  >
                    <p className="text-[11px] font-mono text-muted-foreground tracking-[0.22em] uppercase mb-3">
                      You've entered
                    </p>
                    <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-tight">
                      The{" "}
                      <motion.span
                        className="text-gradient inline-block"
                        animate={glitch ? {
                          x: [-2, 3, -1, 2, 0],
                          filter: [
                            "hue-rotate(0deg) brightness(1)",
                            "hue-rotate(55deg) brightness(1.15)",
                            "hue-rotate(-30deg) brightness(0.9)",
                            "hue-rotate(20deg) brightness(1.1)",
                            "hue-rotate(0deg) brightness(1)",
                          ],
                        } : { x: 0, filter: "hue-rotate(0deg) brightness(1)" }}
                        transition={{ duration: 0.28, times: [0, 0.25, 0.5, 0.75, 1] }}
                      >
                        Hustler
                      </motion.span>
                    </h1>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-muted-foreground text-[15px] leading-relaxed"
                  >
                    Interested to know who's behind this?
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.75 }}
                    className="flex gap-3 w-full"
                  >
                    <button
                      onClick={handleYes}
                      className="flex-1 py-3.5 rounded-full bg-gradient-primary text-primary-foreground font-semibold hover:scale-[1.03] active:scale-[0.97] transition-transform duration-150 text-sm"
                    >
                      Yes, let's go →
                    </button>
                    <button
                      onClick={() => navigate("/404")}
                      className="flex-1 py-3.5 rounded-full border border-border/60 text-muted-foreground hover:border-primary/30 hover:text-foreground transition-colors duration-150 text-sm"
                    >
                      Skip
                    </button>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.35 }}
                    transition={{ delay: 1 }}
                    className="text-[11px] font-mono text-muted-foreground"
                  >
                    — built by vansh.dev —
                  </motion.p>
                </motion.div>
              )}

              {phase === "loading" && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center gap-8 w-full"
                >
                  <motion.p className="text-7xl sm:text-8xl font-extrabold font-mono text-gradient tabular-nums leading-none">
                    {String(progress).padStart(2, "0")}
                    <span className="text-4xl sm:text-5xl align-top mt-2 inline-block">%</span>
                  </motion.p>

                  <div className="w-full h-[2px] bg-border/40 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-primary"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.p
                      key={msg}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.18 }}
                      className="text-xs font-mono text-muted-foreground tracking-wide text-center h-4"
                    >
                      {msg}
                    </motion.p>
                  </AnimatePresence>

                  <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-primary/60"
                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
                        transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
