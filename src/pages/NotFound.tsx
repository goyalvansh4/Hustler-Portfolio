import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Terminal, Code2, GitBranch, Cpu, Zap, Coffee,
  Wifi, Package, Bug, ArrowLeft,
} from "lucide-react";

const FLOATING_ICONS = [
  { Icon: Code2,     x: "8%",  y: "15%", delay: 0    },
  { Icon: GitBranch, x: "88%", y: "12%", delay: 0.3  },
  { Icon: Cpu,       x: "5%",  y: "70%", delay: 0.6  },
  { Icon: Zap,       x: "92%", y: "65%", delay: 0.2  },
  { Icon: Coffee,    x: "15%", y: "88%", delay: 0.9  },
  { Icon: Wifi,      x: "80%", y: "82%", delay: 0.45 },
  { Icon: Package,   x: "50%", y: "8%",  delay: 0.7  },
  { Icon: Bug,       x: "70%", y: "92%", delay: 0.15 },
];

const TERMINAL_LINES = [
  { text: "$ ./explore-portfolio --user=guest", delay: 0.2,  color: "text-muted-foreground" },
  { text: "> GET " + (typeof window !== "undefined" ? window.location.pathname : "/"), delay: 0.7, color: "text-primary/90" },
  { text: "> Resolving route...",               delay: 1.2,  color: "text-muted-foreground" },
  { text: "> Error: no page at this address",   delay: 1.7,  color: "text-red-400"          },
  { text: "> Exit code: 404",                   delay: 2.2,  color: "text-muted-foreground" },
];

export default function NotFound() {
  const navigate  = useNavigate();
  const [visible, setVisible] = useState<number[]>([]);

  useEffect(() => {
    document.title = "404 — Vansh Gupta";
    const timers = TERMINAL_LINES.map((line, i) =>
      setTimeout(() => setVisible((p) => (p.includes(i) ? p : [...p, i])), line.delay * 1000)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: "hsl(222 24% 5%)" }}
    >
      {/* Grid bg */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-[140px] pointer-events-none"
        style={{ background: "hsl(36 96% 56% / 0.08)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[140px] pointer-events-none"
        style={{ background: "hsl(14 78% 60% / 0.06)" }} />

      {/* Floating icons */}
      {FLOATING_ICONS.map(({ Icon, x, y, delay }, i) => (
        <motion.div
          key={i}
          className="absolute text-primary/10"
          style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay, type: "spring", stiffness: 200, damping: 20 }}
        >
          <motion.div
            animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: delay * 2 }}
          >
            <Icon size={28} />
          </motion.div>
        </motion.div>
      ))}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-8 w-full max-w-md text-center">

        {/* Terminal error box */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full rounded-2xl overflow-hidden border border-border/40"
          style={{ background: "hsl(222 20% 8%)" }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border/40">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
            <Terminal size={10} className="ml-auto text-muted-faint" aria-hidden />
            <span className="text-[11px] font-mono text-muted-faint">bash — 80×24</span>
          </div>

          {/* Terminal output */}
          <div className="p-4 font-mono text-xs text-left space-y-1.5 min-h-[120px]">
            <AnimatePresence>
              {TERMINAL_LINES.map((line, i) =>
                visible.includes(i) ? (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={line.color}
                  >
                    {line.text}
                    {i === TERMINAL_LINES.length - 1 && (
                      <span className="text-primary animate-blink ml-1">▋</span>
                    )}
                  </motion.p>
                ) : null
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* 404 number */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 18 }}
        >
          <p className="text-[6rem] sm:text-[8rem] font-extrabold leading-none text-gradient font-mono tabular-nums select-none">
            404
          </p>
        </motion.div>

        {/* Message */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          className="space-y-2"
        >
          <h1 className="text-xl font-bold text-foreground">
            Nothing compiled here
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-[300px] mx-auto">
            This page returned <span className="text-primary font-mono">null</span>. The link
            may be old or mistyped — everything worth seeing is one click back.
          </p>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75 }}
          className="flex flex-col sm:flex-row gap-3 w-full"
        >
          <button
            onClick={() => navigate("/", { replace: true })}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-primary text-primary-foreground font-semibold shadow-glow-primary hover:scale-[1.03] active:scale-[0.98] transition-transform text-sm"
          >
            <ArrowLeft size={15} />
            Back to the portfolio
          </button>
          <a
            href="mailto:vanshgupta7668@gmail.com?subject=Broken%20link%20on%20your%20portfolio"
            className="flex-1 inline-flex items-center justify-center py-3.5 rounded-full border border-border-strong text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors text-sm font-medium"
          >
            Report broken link
          </a>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-[11px] font-mono text-muted-faint"
        >
          — vansh.dev / 404 —
        </motion.p>
      </div>
    </div>
  );
}
