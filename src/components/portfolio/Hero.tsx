import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { Github, Linkedin, Mail, ArrowRight, ArrowDown, ArrowUpRight } from "lucide-react";
import { profile, stats } from "@/data/profile";
import { LocalTimeInline } from "./LocalTime";
import { scrollToId } from "@/lib/smooth-scroll";
import { HeroField } from "./hero-field/HeroField";

const ROLES = [
  "multi-tenant commerce platforms",
  "storefront theme systems",
  "NestJS + GraphQL services",
  "event-driven microservices",
];

const TICKER = [
  "React", "TypeScript", "Next.js", "NestJS", "GraphQL", "Prisma",
  "PostgreSQL", "Kafka", "OpenSearch", "Docker", "Redis", "Tailwind",
];

const FRAMES = ["/avatar/stand.webp", "/avatar/walk.webp", "/avatar/code.webp"];

/* Isolated so its ~20-40 state updates per second (one per keystroke of the
   type/delete cycle) only re-render this small span — not the entire Hero.
   Before this split, every keystroke re-rendered the stats row, ticker,
   socials, CTAs and the "Vansh Gupta" heading along with it, continuously,
   forever. That constant whole-section re-render (not a CLS-visible layout
   shift, just React + Framer Motion re-evaluating everything on every
   parent render) is what read as the page "jhatka" every couple seconds. */
const Typewriter = () => {
  const reduce = useReducedMotion();
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduce) { setText(ROLES[0]); return; }
    const word = ROLES[idx];
    const t = setTimeout(() => {
      if (!deleting) {
        const next = word.slice(0, text.length + 1);
        setText(next);
        if (next === word) setTimeout(() => setDeleting(true), 1900);
      } else {
        const next = word.slice(0, text.length - 1);
        setText(next);
        if (!next) { setDeleting(false); setIdx((i) => (i + 1) % ROLES.length); }
      }
    }, deleting ? 32 : 62);
    return () => clearTimeout(t);
  }, [text, deleting, idx, reduce]);

  return (
    <span className="font-mono text-gradient t-0 sm:t-1">
      {text}
      <span className="text-primary animate-blink ml-0.5 font-normal">▌</span>
    </span>
  );
};

/* Same isolation for the avatar crossfade — its state lived in Hero too,
   re-rendering the whole section every 6s for no reason. */
const AvatarCrossfade = () => {
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 6000);
    return () => clearInterval(id);
  }, [reduce]);

  /* Preload every frame up front so the crossfade never lands on an
     undecoded image — that stall is what reads as a flicker. */
  useEffect(() => {
    FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  return (
    <AnimatePresence>
      {FRAMES.map((src, i) =>
        i === frame ? (
          <motion.img
            key={src}
            src={src}
            alt=""
            aria-hidden
            loading="eager"
            decoding="async"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-contain object-bottom-right select-none"
            /* No blend mode — `screen` against a near-black page erased the
               dark clothing entirely. Straight alpha keeps the figure read. */
            style={{ filter: "blur(0.3px) grayscale(0.25)" }}
          />
        ) : null
      )}
    </AnimatePresence>
  );
};

export const Hero = () => {
  /* Used only to gate this one decorative keyframe — a media-query
     subscription that essentially never changes value, so it doesn't
     reintroduce the re-render churn the typewriter/avatar state caused. */
  const reduce = useReducedMotion();

  return (
    <section id="home" className="relative min-h-[100svh] flex flex-col overflow-hidden">
      {/* ---------- Backdrop ---------- */}
      <div className="absolute inset-0 z-[1] grid-bg pointer-events-none" />
      <div className="noise z-[1]" />
      {/* Opacity-only pulse — animating `scale` on a heavily-blurred element
          this large forces re-rasterization every frame, which is what reads
          as screen jitter on weaker mobile GPUs. Opacity is compositor-only. */}
      <motion.div
        className="absolute -top-56 right-[-10%] w-[620px] h-[620px] rounded-full bg-primary/[0.09] blur-[150px] pointer-events-none z-[1]"
        style={{ willChange: "opacity" }}
        animate={reduce ? {} : { opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute -bottom-56 -left-32 w-[560px] h-[560px] rounded-full bg-secondary/[0.07] blur-[150px] pointer-events-none z-[1]" />

      {/* Particle wave — canvas on phones, three.js on desktop (lazy).
          Masked so it rises out of the bottom edge instead of sitting
          behind the copy. */}
      <HeroField
        className="absolute inset-x-0 bottom-0 h-[58%] sm:h-[62%] z-[1] opacity-70"
      />

      {/* Avatar — decorative. Anchored inside the same max-width as the copy so
          it never strands itself against the bezel on ultrawide displays. */}
      <div className="absolute inset-0 z-[2] hidden lg:block pointer-events-none">
        <div className="relative mx-auto h-full w-full max-w-[78rem]">
          {/* Explicit size on the wrapper — the images inside are now
              `absolute inset-0` (for the crossfade) so they no longer give
              this box its dimensions themselves. */}
          <div
            className="absolute right-0 bottom-0 xl:right-[-2%] h-[72vh] w-[36vw] max-w-[520px]"
            style={{
              maskImage: "radial-gradient(ellipse 76% 84% at 56% 48%, black 22%, transparent 70%)",
              WebkitMaskImage: "radial-gradient(ellipse 76% 84% at 56% 48%, black 22%, transparent 70%)",
            }}
          >
            <AvatarCrossfade />
          </div>
        </div>
      </div>

      {/* ---------- Content ---------- */}
      <div className="shell relative z-10 flex-1 flex items-center pt-28 pb-12 sm:pt-32">
        <div className="w-full">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}
            className="max-w-[38rem]"
          >
            {/* Availability — factual, not a badge collection */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.55, ease: EASE }}
              className="pill-live"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-70" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              Open to work
            </motion.div>

            {/* Letters rise out of a clipped line one by one. The real
                text lives in aria-label; the spans are presentational. */}
            <motion.h1
              aria-label={profile.name}
              variants={{ show: { transition: { staggerChildren: 0.035 } } }}
              className="mt-7 t-6 font-black leading-[0.94]"
            >
              {profile.name.split(" ").map((word, wi) => (
                <span key={word} aria-hidden className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom">
                  {word.split("").map((ch, ci) => (
                    <motion.span
                      key={ci}
                      variants={{
                        hidden: { y: "105%", opacity: 0 },
                        show: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
                      }}
                      className="inline-block will-change-transform"
                    >
                      {ch}
                    </motion.span>
                  ))}
                  {wi === 0 && <span className="inline-block">&nbsp;</span>}
                </span>
              ))}
            </motion.h1>

            {/* Role line — the fixed prefix carries the identity, the typed
                part carries the specifics.

                The <br> is unconditional (not just at sm:+) so the typed
                role always starts its own line regardless of length. With
                the break only applying above sm:, a short typed word sat on
                line 1 next to "building" while a long one wrapped it to
                line 2 — the typed text itself jumped position every few
                keystrokes even though the paragraph's total height (fixed
                by min-height below) never changed. That per-keystroke text
                jump, not a container resize, was the remaining shake. */}
            <motion.p
              variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.65, ease: EASE }}
              className="mt-5 t-1 sm:t-2 font-semibold leading-snug min-h-[2.4em]"
            >
              <span className="text-foreground">Full stack engineer</span>
              <span className="text-muted-foreground/60"> building</span>
              <br />
              <Typewriter />
            </motion.p>

            <motion.p
              variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.65, ease: EASE }}
              className="mt-7 text-[15px] sm:text-base text-muted-foreground leading-[1.7] max-w-[34rem]"
            >
              I build features end to end — from the interface a customer touches down to the
              services and schema behind it. Currently on a no-code commerce builder; on the side
              I run{" "}
              <a
                href="https://stage.godevelopers.space/about"
                target="_blank"
                rel="noreferrer"
                className="text-primary font-medium underline decoration-primary/30 underline-offset-4 hover:decoration-primary transition-colors"
              >
                Hustlers
              </a>{" "}
              — a dozen live services and a team that ships daily.
            </motion.p>

            {/* Actions — exactly one primary. Résumé is a quiet third tier. */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.65, ease: EASE }}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <button
                onClick={() => scrollToId("projects")}
                className="btn btn-primary btn-lg"
              >
                View selected work
                <ArrowRight size={16} className="arrow" />
              </button>
              <button
                onClick={() => scrollToId("contact")}
                className="btn btn-secondary btn-lg"
              >
                Get in touch
              </button>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost btn-lg"
              >
                Résumé
                <ArrowUpRight size={14} className="arrow" />
              </a>
            </motion.div>

            {/* Socials + location on one quiet line */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mt-9 flex items-center gap-1"
            >
              {[
                { href: profile.socials.github, Icon: Github, label: "GitHub" },
                { href: profile.socials.linkedin, Icon: Linkedin, label: "LinkedIn" },
                { href: `mailto:${profile.email}`, Icon: Mail, label: "Email" },
              ].map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  aria-label={label}
                  className="p-2.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-surface-2/70 transition-colors duration-200"
                >
                  <Icon size={17} />
                </a>
              ))}
              <span className="ml-3 pl-4 border-l border-border font-mono text-[11px] text-muted-foreground/60">
                Roorkee, India · <LocalTimeInline />
              </span>
            </motion.div>
          </motion.div>

          {/* Stats — 2×2 on mobile, 4-up from sm. Divider lines instead of
              boxes: less visual noise, reads more editorial. */}
          <motion.dl
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
            className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-y-7 gap-x-4 max-w-3xl border-t border-border/70 pt-8"
          >
            {stats.map((s) => (
              <div key={s.label} className="sm:border-l sm:border-border/70 sm:pl-5 first:sm:border-l-0 first:sm:pl-0">
                <dd className="font-mono t-2 font-bold text-gradient tnum leading-none">{s.value}</dd>
                <dt className="mt-2 text-[13px] font-medium text-foreground">{s.label}</dt>
                <p className="mt-0.5 text-[11px] text-muted-foreground/60 leading-snug">{s.sub}</p>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>

      {/* ---------- Tech ticker: proof of the stack, in motion ---------- */}
      <div className="relative z-10 border-y border-border/60 bg-surface-1/40 backdrop-blur-sm py-3.5">
        <div className="marquee-mask overflow-hidden pause-on-hover">
          <div className="flex w-max animate-marquee gap-8">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span
                key={`${t}-${i}`}
                className="flex items-center gap-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground/45 whitespace-nowrap"
              >
                {t}
                <span className="h-1 w-1 rounded-full bg-primary/30" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll cue — starts the journey */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        onClick={() => scrollToId("about")}
        className="relative z-10 mx-auto mt-6 mb-8 flex flex-col items-center gap-2 group"
        aria-label="Scroll to about"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/40 group-hover:text-muted-foreground transition-colors">
          Scroll
        </span>
        <motion.span
          animate={reduce ? {} : { y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="text-primary/50 group-hover:text-primary transition-colors"
        >
          <ArrowDown size={14} />
        </motion.span>
      </motion.button>
    </section>
  );
};
