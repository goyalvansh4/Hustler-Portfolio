import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/profile";

const ROLES = ["Software Engineer", "Hustler", "Full-Stack Builder", "Problem Solver"];

export const Hero = () => {
  const [text, setText] = useState("");
  const [roleIdx, setRoleIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = ROLES[roleIdx];
    const speed = deleting ? 50 : 90;
    const t = setTimeout(() => {
      if (!deleting) {
        const next = word.slice(0, text.length + 1);
        setText(next);
        if (next === word) setTimeout(() => setDeleting(true), 1300);
      } else {
        const next = word.slice(0, text.length - 1);
        setText(next);
        if (next === "") {
          setDeleting(false);
          setRoleIdx((i) => (i + 1) % ROLES.length);
        }
      }
    }, speed);
    return () => clearTimeout(t);
  }, [text, deleting, roleIdx]);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden"
    >
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary/20 blur-[120px] animate-pulse-glow" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-secondary/20 blur-[120px]" />

      <div className="container relative z-10 grid md:grid-cols-[1.3fr_1fr] gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/40 bg-primary/5 mb-6">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-75" />
              <span className="relative rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-xs font-mono text-primary">Available for opportunities</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight">
            Hi, I'm <span className="text-gradient">Vansh Gupta</span>
          </h1>

          <p className="mt-4 text-xl sm:text-2xl md:text-3xl font-mono text-muted-foreground">
            <span className="text-primary">$</span> I'm a{" "}
            <span className="text-foreground">{text}</span>
            <span className="text-primary animate-blink">▋</span>
          </p>

          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
            SDE @ <span className="text-foreground font-medium">Digital Umbrella</span>. Founder of
            the <span className="text-foreground font-medium">Hustlers</span> initiative — shipping
            multi-tenant platforms, design systems, and developer tools. I turn ideas into
            production faster than your CI pipeline.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="px-6 py-3 rounded-full bg-gradient-primary text-primary-foreground font-medium shadow-glow-primary hover:scale-105 transition-transform"
            >
              See my work
            </a>
            <a
              href="#contact"
              className="px-6 py-3 rounded-full border border-border bg-card/50 hover:border-primary hover:text-primary transition-colors font-medium"
            >
              Get in touch
            </a>
          </div>

          <div className="mt-8 flex items-center gap-4">
            <a href={profile.socials.github} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition" aria-label="GitHub">
              <Github size={20} />
            </a>
            <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition" aria-label="LinkedIn">
              <Linkedin size={20} />
            </a>
            <a href={`mailto:${profile.email}`} className="text-muted-foreground hover:text-primary transition" aria-label="Email">
              <Mail size={20} />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative mx-auto"
        >
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 animate-float">
            <div className="absolute inset-0 rounded-3xl bg-gradient-primary blur-2xl opacity-50" />
            <div className="relative w-full h-full rounded-3xl glass glow-border p-6 flex flex-col justify-between font-mono text-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-destructive/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-primary/80" />
                <span className="ml-3 text-xs text-muted-foreground">~/vansh.tsx</span>
              </div>
              <div className="space-y-1 text-xs sm:text-sm">
                <p><span className="text-secondary">const</span> <span className="text-primary">dev</span> = {"{"}</p>
                <p className="pl-4"><span className="text-accent">name</span>: <span className="text-primary-glow">'Vansh'</span>,</p>
                <p className="pl-4"><span className="text-accent">role</span>: <span className="text-primary-glow">'SDE'</span>,</p>
                <p className="pl-4"><span className="text-accent">stack</span>: [<span className="text-primary-glow">'TS'</span>, <span className="text-primary-glow">'React'</span>],</p>
                <p className="pl-4"><span className="text-accent">coffee</span>: <span className="text-secondary">true</span>,</p>
                <p>{"}"};</p>
              </div>
              <p className="text-xs text-muted-foreground">{"// always shipping ✦"}</p>
            </div>
          </div>
        </motion.div>
      </div>

      <a href="#about" aria-label="Scroll" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-primary">
        <ArrowDown className="animate-bounce" size={20} />
      </a>
    </section>
  );
};
