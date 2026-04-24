import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Github, Linkedin, Mail, Terminal, FileText } from "lucide-react";
import { profile } from "@/data/profile";

const ROLES = [
  "Software Engineer",
  "Full-Stack Builder",
  "Side-Project Addict",
  "Open Source Enjoyer",
];

const DESKTOP_FRAMES = [
  "/avatar/stand.png",
  "/avatar/walk.png",
  "/avatar/code.png",
];

export const Hero = () => {
  const [text, setText]         = useState("");
  const [roleIdx, setRoleIdx]   = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [deskIdx, setDeskIdx]   = useState(0);

  /* Typewriter */
  useEffect(() => {
    const word  = ROLES[roleIdx];
    const speed = deleting ? 45 : 85;
    const t = setTimeout(() => {
      if (!deleting) {
        const next = word.slice(0, text.length + 1);
        setText(next);
        if (next === word) setTimeout(() => setDeleting(true), 1600);
      } else {
        const next = word.slice(0, text.length - 1);
        setText(next);
        if (next === "") { setDeleting(false); setRoleIdx((i) => (i + 1) % ROLES.length); }
      }
    }, speed);
    return () => clearTimeout(t);
  }, [text, deleting, roleIdx]);

  /* Desktop avatar cycle */
  useEffect(() => {
    const id = setInterval(() => {
      setDeskIdx(i => (i + 1) % DESKTOP_FRAMES.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden pt-20 pb-16"
    >
      {/* Grid bg */}
      <div className="absolute inset-0 z-[1] grid-bg pointer-events-none" />
      {/* Ambient glows */}
      <div className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-primary/10 blur-[140px] pointer-events-none z-[1] animate-pulse-glow" />
      <div className="absolute -bottom-40 -right-40 w-[480px] h-[480px] rounded-full bg-secondary/10 blur-[140px] pointer-events-none z-[1]" />

      <div className="container relative z-10 w-full">

        {/* Desktop avatar — right side, mirrored distance from edge */}
        <div
          className="absolute right-[6%] top-1/2 -translate-y-1/2 pointer-events-none hidden md:block"
          style={{
            maskImage: "radial-gradient(ellipse 78% 82% at 58% 50%, black 25%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse 78% 82% at 58% 50%, black 25%, transparent 70%)",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={deskIdx}
              src={DESKTOP_FRAMES[deskIdx]}
              alt=""
              aria-hidden
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1,  scale: 1 }}
              exit={{    opacity: 0,  scale: 0.97 }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
              className="h-[72vh] w-auto object-contain select-none"
              style={{ mixBlendMode: "screen", opacity: 0.42, filter: "blur(0.4px) grayscale(0.2)" }}
            />
          </AnimatePresence>
        </div>

        {/* Hero text */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="max-w-[560px]"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/35 bg-primary/8 mb-6">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-60" />
              <span className="relative rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-xs font-mono text-primary tracking-wide">Open to work</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-[4.2rem] font-extrabold leading-[1.08] tracking-tight">
            Hey, I'm{" "}
            <span className="text-gradient">Vansh Gupta</span>
          </h1>

          <p className="mt-5 text-lg sm:text-xl md:text-2xl font-mono text-muted-foreground">
            <span className="text-primary/70">{">"}</span>{" "}
            <span className="text-foreground/90">{text}</span>
            <span className="text-primary animate-blink ml-0.5">|</span>
          </p>

          <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-[1.75]">
            SDE at{" "}
            <span className="text-foreground font-semibold">Digital Umbrella</span>. I build
            things that actually ship — multi-tenant platforms, internal tools, and a bunch of
            side projects under the{" "}
            <a href="https://godevelopers.online" target="_blank" rel="noreferrer"
              className="text-primary hover:underline underline-offset-2">Hustlers.</a>{" "}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects"
              onClick={(e) => { e.preventDefault(); document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" }); }}
              className="px-6 py-3 rounded-full bg-gradient-primary text-primary-foreground font-semibold shadow-glow-primary hover:scale-[1.03] active:scale-[0.97] transition-transform duration-150 text-sm">
              See my work
            </a>
            <a href="#contact"
              onClick={(e) => { e.preventDefault(); document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" }); }}
              className="px-6 py-3 rounded-full border border-border bg-card/40 hover:border-primary/60 hover:text-primary transition-colors duration-150 font-medium text-sm">
              Get in touch
            </a>
            <a href={profile.resumeUrl} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-border bg-card/40 hover:border-primary/60 hover:text-primary transition-colors duration-150 font-medium text-sm">
              <FileText size={14} />
              Resume
            </a>
          </div>

          <div className="mt-9 flex items-center gap-5">
            <a href={profile.socials.github} target="_blank" rel="noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors" aria-label="GitHub">
              <Github size={19} />
            </a>
            <a href={profile.socials.linkedin} target="_blank" rel="noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors" aria-label="LinkedIn">
              <Linkedin size={19} />
            </a>
            <a href={`mailto:${profile.email}`}
              className="text-muted-foreground hover:text-primary transition-colors" aria-label="Email">
              <Mail size={19} />
            </a>
            <span className="w-px h-4 bg-border" />
            <span className="text-xs font-mono text-muted-foreground">Roorkee, India</span>
          </div>
        </motion.div>

        {/* Code palette — mobile only */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.35 }}
          className="mt-8 w-[272px] z-10 md:hidden"
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-gradient-primary blur-2xl opacity-20" />
            <div className="relative rounded-2xl glass glow-border p-4 flex flex-col gap-2.5 font-mono text-sm">
              <div className="flex items-center gap-1.5 pb-2 border-b border-border/60">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
                <Terminal size={11} className="ml-auto text-muted-foreground/50" />
                <span className="text-[10px] text-muted-foreground/50">vansh.config.ts</span>
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed">
                <p><span className="text-secondary">export const</span>{" "}<span className="text-primary">me</span> = {"{"}</p>
                <p className="pl-4"><span className="text-accent">name</span>:{" "}<span className="text-foreground/80">"Vansh"</span>,</p>
                <p className="pl-4"><span className="text-accent">age</span>:{" "}<span className="text-primary/90">23</span>,</p>
                <p className="pl-4"><span className="text-accent">building</span>:{" "}<span className="text-foreground/80">"Outlet"</span>,</p>
                <p className="pl-4"><span className="text-accent">openTo</span>: [<span className="text-foreground/80">"roles"</span>,{" "}<span className="text-foreground/80">"collab"</span>],</p>
                <p className="pl-4"><span className="text-accent">coffee</span>:{" "}<span className="text-primary/90">Infinity</span>,</p>
                <p>{"}"}</p>
              </div>
              <p className="text-[10px] text-muted-foreground/50 border-t border-border/60 pt-2">
                {"// always shipping, rarely sleeping"}
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
};
