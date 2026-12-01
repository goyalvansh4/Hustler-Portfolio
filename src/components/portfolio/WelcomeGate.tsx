import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Briefcase, Code2, Compass, Rocket, type LucideIcon } from "lucide-react";
import { MascotScene } from "./Mascot";
import type { Mood } from "@/lib/mascot";
import { getVisitorRole, type VisitorRole } from "@/lib/visitor";
import { cn } from "@/lib/utils";

/* "Who's visiting?" — the welcome screen as a shortcut, not a wait.
   One tap takes each kind of visitor straight to what they came for,
   and the mascot reacts to whatever you point at. */

type Choice = {
  role: VisitorRole;
  title: string;
  sub: string;
  Icon: LucideIcon;
  mood: Mood;
  line: string;
};

const CHOICES: Choice[] = [
  { role: "recruiter", title: "Recruiter", sub: "Experience & resume", Icon: Briefcase, mood: "idle", line: "Straight to the experience. I like you already." },
  { role: "client", title: "Client", sub: "What I build + a call", Icon: Rocket, mood: "oops", line: "Pull up a chair — tell me about your project." },
  { role: "developer", title: "Developer", sub: "Projects & GitHub", Icon: Code2, mood: "thinking", line: "Code first. Respect." },
  { role: "explorer", title: "Just looking", sub: "The full tour", Icon: Compass, mood: "happy", line: "Grab a board, let's roll." },
];

const GREETING = "Hey, I'm Vansh 👋";
const EASE = [0.16, 1, 0.3, 1] as const;

export const WelcomeGate = ({ onEnter }: { onEnter: (role: VisitorRole) => void }) => {
  const reduce = useReducedMotion();
  const last = useRef(getVisitorRole()).current;
  const [hover, setHover] = useState<VisitorRole | null>(null);
  const [picked, setPicked] = useState<VisitorRole | null>(null);

  const pick = useCallback(
    (role: VisitorRole) => {
      if (picked) return;
      setPicked(role);
      /* A beat for the chosen card to pop before the curtain lifts. */
      setTimeout(() => onEnter(role), reduce ? 0 : 380);
    },
    [picked, onEnter, reduce]
  );

  /* 1–4 pick, Esc = just looking. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= CHOICES.length) pick(CHOICES[n - 1].role);
      else if (e.key === "Escape") pick("explorer");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const active = CHOICES.find((c) => c.role === (picked ?? hover));

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[200] overflow-y-auto overflow-x-hidden bg-background"
      style={{ clipPath: "inset(0 0 0% 0)" }}
    >
      <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />
      <div className="absolute left-1/2 top-[30%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.10] blur-[120px] pointer-events-none" />

      <p className="absolute left-5 top-5 sm:left-8 sm:top-7 font-mono text-sm font-semibold">
        <span className="text-gradient">vansh</span>
        <span className="text-muted-faint">.dev</span>
      </p>

      <div className="relative mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-center px-5 pb-8 pt-16 sm:py-16 [@media(max-height:640px)]:pt-12 [@media(max-height:640px)]:pb-5">
        {/* Mascot + speech bubble. The scene and the line both change with
            the card under your pointer — he's listening. */}
        <div className="flex items-end gap-3">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            <motion.div
              animate={reduce ? {} : { y: [0, -4, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <MascotScene
                mood={active?.mood ?? "idle"}
                className="h-20 w-20 sm:h-32 sm:w-32 [@media(max-height:640px)]:h-16 [@media(max-height:640px)]:w-16 rounded-2xl ring-1 ring-border-strong shadow-lg-1"
              />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25, duration: 0.4, ease: EASE }}
            className="relative mb-5 min-h-[44px] max-w-[13.5rem] sm:max-w-[16rem] rounded-2xl rounded-bl-md border border-border-strong bg-surface-1/90 px-4 py-2.5 backdrop-blur"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active?.line ?? GREETING}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="text-[14px] font-medium leading-snug text-foreground"
              >
                {active?.line ?? GREETING}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>

        <motion.h1
          id="gate-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.5, ease: EASE }}
          className="mt-6 sm:mt-8 [@media(max-height:640px)]:mt-4 text-center t-5 font-black leading-[1.02]"
        >
          Who's <span className="text-gradient">visiting?</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.22, duration: 0.5 }}
          className="mt-3 text-center text-[15px] text-muted-foreground [@media(max-height:640px)]:hidden"
        >
          Pick one — I'll take you straight there.
        </motion.p>

        <div className="mt-6 sm:mt-8 [@media(max-height:640px)]:mt-5 grid w-full grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {CHOICES.map(({ role, title, sub, Icon }, i) => {
            const isPicked = picked === role;
            const dimmed = picked !== null && !isPicked;
            return (
              <motion.button
                key={role}
                onClick={() => pick(role)}
                onPointerEnter={() => setHover(role)}
                onPointerLeave={() => setHover((h) => (h === role ? null : h))}
                onFocus={() => setHover(role)}
                onBlur={() => setHover((h) => (h === role ? null : h))}
                initial={{ opacity: 0, y: 18 }}
                animate={{
                  opacity: dimmed ? 0.3 : 1,
                  y: 0,
                  scale: isPicked ? 1.04 : dimmed ? 0.97 : 1,
                }}
                transition={{ delay: picked ? 0 : 0.3 + i * 0.06, duration: 0.35, ease: EASE }}
                whileHover={picked ? undefined : { y: -4 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  "group relative flex min-h-[112px] sm:min-h-[132px] [@media(max-height:640px)]:min-h-0 flex-col items-start rounded-2xl border p-4 text-left outline-offset-2 sm:p-5",
                  "transition-colors duration-200",
                  isPicked
                    ? "border-primary bg-primary/[0.10] shadow-glow-primary"
                    : "border-border bg-surface-1/70 hover:border-primary/50 hover:bg-primary/[0.05] focus-visible:border-primary"
                )}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/25 bg-primary/[0.08] text-primary transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon size={18} />
                  </span>
                  <kbd className="hidden sm:inline-grid h-6 min-w-6 place-items-center rounded-md border border-border-strong px-1.5 font-mono text-[11px] text-muted-faint">
                    {i + 1}
                  </kbd>
                </span>
                <span className="mt-3 sm:mt-4 text-[16px] font-bold leading-tight">{title}</span>
                <span className="mt-1 text-[13px] leading-snug text-muted-foreground">{sub}</span>
                {last === role && !picked && (
                  <span className="absolute -top-2.5 right-3 rounded-full border border-primary/40 bg-background px-2 py-0.5 text-[11px] font-semibold text-primary">
                    Last time
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <p className="mt-6 hidden text-center text-[12px] text-muted-faint sm:block">
          Press <kbd className="font-mono text-muted-foreground">1</kbd>–<kbd className="font-mono text-muted-foreground">4</kbd>
          <span className="mx-2">·</span>
          <kbd className="font-mono text-muted-foreground">Esc</kbd> to just look around
        </p>
      </div>
    </motion.div>
  );
};
