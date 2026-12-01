import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { profile, chapters } from "@/data/profile";
import { scrollToId as scrollTo, setScrollLocked } from "@/lib/smooth-scroll";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { useVisitorRole, type VisitorRole } from "@/lib/visitor";

/* The welcome screen's answer decides which action leads. A recruiter
   wants the resume, a client wants a call, a developer wants code. */
type Cta = { label: string; href?: string; to?: string };
const CTAS: Record<VisitorRole | "default", { ghost: Cta; primary: Cta }> = {
  recruiter: { ghost: { label: "Book a call", href: profile.callUrl }, primary: { label: "Resume", href: profile.resumeUrl } },
  client:    { ghost: { label: "Resume", href: profile.resumeUrl }, primary: { label: "Book a call", href: profile.callUrl } },
  developer: { ghost: { label: "Resume", href: profile.resumeUrl }, primary: { label: "GitHub", href: profile.socials.github } },
  explorer:  { ghost: { label: "Resume", href: profile.resumeUrl }, primary: { label: "Hire me", to: "contact" } },
  default:   { ghost: { label: "Resume", href: profile.resumeUrl }, primary: { label: "Hire me", to: "contact" } },
};

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const role = useVisitorRole();
  const ctas = CTAS[role ?? "default"];
  useBackToClose(open, () => setOpen(false));
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");

  /* Reading-progress bar. Spring-smoothed so it glides rather than jitters. */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Active section — rootMargin biased to the upper third so the label
     flips when a section genuinely takes over the viewport. */
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  /* Where to go once the mobile sheet has closed. A stopped Lenis
     silently ignores scrollTo(), so navigating *while* the sheet still
     holds the scroll lock did nothing — the old bug. We queue the target,
     close, unlock, and only then scroll. */
  const pendingTarget = useRef<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const go = (id: string) => {
    if (!open) return scrollTo(id);
    pendingTarget.current = id;
    setOpen(false);
  };

  /* Lock scroll behind the mobile sheet; flush the queued jump on close. */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    setScrollLocked(open);
    if (!open && pendingTarget.current) {
      const id = pendingTarget.current;
      pendingTarget.current = null;
      requestAnimationFrame(() => scrollTo(id));
    }
    return () => { document.body.style.overflow = ""; setScrollLocked(false); };
  }, [open]);

  /* Esc closes the sheet and hands focus back to the trigger; growing
     past the md breakpoint closes it too (the sheet is md:hidden, so it
     would otherwise stay open invisibly and keep the page locked). */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); triggerRef.current?.focus(); }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const activeChapter = chapters.find((c) => c.id === active) ?? chapters[0];

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-[padding,background-color,border-color] duration-300 ease-out-expo",
          scrolled
            ? "py-2.5 bg-background/70 backdrop-blur-xl border-b border-border/70"
            : "py-4 sm:py-5 border-b border-transparent"
        )}
      >
        <nav className="shell flex items-center justify-between gap-4">
          {/* Wordmark + current chapter. The chapter readout is the
              journey cue — you always know which chapter you're in. */}
          <button
            onClick={() => go("home")}
            className="flex items-center gap-3 shrink-0 group min-h-[44px]"
            aria-label="Back to top"
          >
            <span className="font-mono text-sm font-semibold tracking-tight">
              <span className="text-gradient">vansh</span>
              <span className="text-muted-faint">.dev</span>
            </span>
            <span className="hidden lg:flex items-center gap-2 pl-3 border-l border-border">
              <span className="font-mono text-[11px] text-primary/90 tnum">{activeChapter.no}</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeChapter.kicker}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="label text-muted-foreground"
                >
                  {activeChapter.kicker}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>

          {/* Desktop nav — pill indicator slides between items */}
          <ul className="hidden md:flex items-center gap-0.5 p-1 rounded-full border border-border/60 bg-surface-1/50 backdrop-blur-sm">
            {chapters.map((c) => {
              const isActive = active === c.id;
              return (
                <li key={c.id} className="relative">
                  <button
                    onClick={() => scrollTo(c.id)}
                    className={cn(
                      "relative z-10 px-3.5 py-1.5 text-[13px] font-medium rounded-full transition-colors duration-200",
                      isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {c.kicker}
                  </button>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-gradient-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {/* Desktop actions — one primary, one secondary. Nothing more. */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <CtaLink cta={ctas.ghost} className="btn btn-ghost btn-sm" onNavigate={go} />
            <CtaLink cta={ctas.primary} className="btn btn-primary btn-sm" onNavigate={go} />
          </div>

          {/* Mobile trigger */}
          <button
            ref={triggerRef}
            aria-controls="mobile-menu"
            className="md:hidden -mr-2.5 grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-surface-2/70"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "x" : "menu"}
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.16 }}
                className="block"
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </nav>

        {/* Reading progress — hairline, sits on the nav's bottom edge */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-primary"
          style={{ scaleX: progress }}
        />
      </header>

      {/* ---------- Mobile sheet ---------- */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-background/80 backdrop-blur-md md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              id="mobile-menu"
              className="fixed top-[4.5rem] inset-x-4 z-50 md:hidden panel panel-lit overflow-hidden shadow-xl-1 max-h-[calc(100dvh-6rem)] overflow-y-auto"
            >
              {/* Numbered list — reinforces the chapter journey */}
              <nav className="p-2">
                {chapters.map((c, i) => {
                  const isActive = active === c.id;
                  return (
                    <motion.button
                      key={c.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 + i * 0.035, duration: 0.28 }}
                      onClick={() => go(c.id)}
                      className={cn(
                        "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left transition-colors duration-200",
                        isActive ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:bg-surface-2/70"
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono text-[11px] tnum w-5",
                          isActive ? "text-primary" : "text-muted-faint"
                        )}
                      >
                        {c.no}
                      </span>
                      <span className="flex-1 text-[15px] font-medium">{c.kicker}</span>
                      {isActive && (
                        <motion.span
                          layoutId="mobile-dot"
                          className="h-1.5 w-1.5 rounded-full bg-primary"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              <div className="p-3 border-t border-border/60 grid grid-cols-2 gap-2.5">
                <CtaLink cta={ctas.ghost} className="btn btn-secondary btn-sm" onNavigate={go} onExternal={() => setOpen(false)} />
                <CtaLink cta={ctas.primary} className="btn btn-primary btn-sm" onNavigate={go} onExternal={() => setOpen(false)} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const CtaLink = ({
  cta,
  className,
  onNavigate,
  onExternal,
}: {
  cta: Cta;
  className: string;
  onNavigate: (id: string) => void;
  onExternal?: () => void;
}) =>
  cta.href ? (
    <a href={cta.href} target="_blank" rel="noreferrer" onClick={onExternal} className={className}>
      {cta.label}
      <ArrowUpRight size={13} className="arrow" />
    </a>
  ) : (
    <button onClick={() => onNavigate(cta.to!)} className={className}>
      {cta.label}
    </button>
  );
