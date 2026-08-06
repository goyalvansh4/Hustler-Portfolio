import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { profile, chapters } from "@/data/profile";

const scrollTo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const navH = document.querySelector("header")?.offsetHeight ?? 64;
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - navH - 12,
    behavior: "smooth",
  });
};

export const Navbar = () => {
  const [open, setOpen] = useState(false);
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

  /* Lock scroll behind the mobile sheet */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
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
              journey cue — you always know which of the six you're in. */}
          <button
            onClick={() => scrollTo("home")}
            className="flex items-center gap-3 shrink-0 group"
            aria-label="Back to top"
          >
            <span className="font-mono text-sm font-semibold tracking-tight">
              <span className="text-gradient">vansh</span>
              <span className="text-muted-foreground/50">.dev</span>
            </span>
            <span className="hidden lg:flex items-center gap-2 pl-3 border-l border-border">
              <span className="font-mono text-[11px] text-primary/70 tnum">{activeChapter.no}</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeChapter.kicker}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground"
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
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm"
            >
              Résumé
              <ArrowUpRight size={13} className="arrow" />
            </a>
            <button onClick={() => scrollTo("contact")} className="btn btn-primary btn-sm">
              Get in touch
            </button>
          </div>

          {/* Mobile trigger */}
          <button
            className="md:hidden -mr-2 p-2.5 text-foreground"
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
              className="fixed top-[4.5rem] inset-x-4 z-50 md:hidden panel panel-lit rounded-2xl overflow-hidden shadow-xl-1"
            >
              {/* Numbered list — reinforces the six-chapter journey */}
              <nav className="p-2">
                {chapters.map((c, i) => {
                  const isActive = active === c.id;
                  return (
                    <motion.button
                      key={c.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 + i * 0.035, duration: 0.28 }}
                      onClick={() => { scrollTo(c.id); setOpen(false); }}
                      className={cn(
                        "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left transition-colors duration-200",
                        isActive ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:bg-surface-2/70"
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono text-[11px] tnum w-5",
                          isActive ? "text-primary" : "text-muted-foreground/40"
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

              <div className="p-3 pt-1 border-t border-border/60 grid grid-cols-2 gap-2.5">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Résumé
                  <ArrowUpRight size={13} />
                </a>
                <button
                  onClick={() => { scrollTo("contact"); setOpen(false); }}
                  className="btn btn-primary btn-sm"
                >
                  Get in touch
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
