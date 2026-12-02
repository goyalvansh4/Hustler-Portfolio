import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { startSmoothScroll, setScrollLocked, scrollToId } from "@/lib/smooth-scroll";
import { ROLE_TARGET, setVisitorRole, type VisitorRole } from "@/lib/visitor";
import { startSpotlight } from "@/lib/spotlight";
import { Navbar }      from "@/components/portfolio/Navbar";
import { Hero }        from "@/components/portfolio/Hero";
import { About }       from "@/components/portfolio/About";
import { Services }    from "@/components/portfolio/Services";
import { Experience }  from "@/components/portfolio/Experience";
import { Projects }    from "@/components/portfolio/Projects";
import { Skills }      from "@/components/portfolio/Skills";
import { Contact }     from "@/components/portfolio/Contact";
import { Chatbot }     from "@/components/portfolio/Chatbot";
import { WelcomeGate } from "@/components/portfolio/WelcomeGate";
import { Preloader }   from "@/components/portfolio/Preloader";

const DESTINATION: Record<VisitorRole, string> = {
  recruiter: "Experience",
  client: "Services",
  developer: "Projects",
  explorer: "Full tour",
};

const Index = () => {
  /* Intro on every full page load: "Who's visiting?" → the jungle loader
     → the page, landed on the section that visitor came for.
     `?nointro` (or sessionStorage "intro-off") skips it for tests and
     screenshots. */
  const [phase, setPhase] = useState<"gate" | "loading" | "done">(() => {
    try {
      return !new URLSearchParams(window.location.search).has("nointro") &&
        sessionStorage.getItem("intro-off") !== "1"
        ? "gate"
        : "done";
    } catch {
      return "gate";
    }
  });
  const [role, setRole] = useState<VisitorRole | null>(null);
  const gateVisible = phase !== "done";

  useEffect(() => {
    document.title = "Vansh Gupta — Full Stack Engineer";
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta(
      "description",
      "Vansh Gupta — freelance full stack developer in Roorkee, India. Web apps, SaaS, e-commerce stores and APIs built end to end with React, Next.js, NestJS and Postgres. Available for projects and full-time roles."
    );
  }, []);

  useEffect(() => startSmoothScroll(), []);
  useEffect(() => startSpotlight(), []);
  /* Unlock first, then jump: a stopped Lenis ignores scrollTo. The jump
     happens under the exit curtain, so the reveal lands on the section. */
  const pendingTarget = useRef<string | null>(null);
  useEffect(() => {
    setScrollLocked(gateVisible);
    if (!gateVisible && pendingTarget.current) {
      const id = pendingTarget.current;
      pendingTarget.current = null;
      requestAnimationFrame(() => scrollToId(id, { immediate: true }));
    }
  }, [gateVisible]);

  const handlePick = useCallback((picked: VisitorRole) => {
    setVisitorRole(picked);
    setRole(picked);
    /* Always set — "Just looking" must land on top even if the browser
       restored an old scroll position on reload. */
    pendingTarget.current = ROLE_TARGET[picked];
    setPhase("loading");
  }, []);
  const handleLoaded = useCallback(() => setPhase("done"), []);

  return (
    /* reducedMotion="user" — every framer animation on the page respects
       the OS setting without each component checking it. */
    <MotionConfig reducedMotion="user">
      {/* AnimatePresence here (not just inside the loader) means React
         keeps this in the tree until its own exit animation completes,
         instead of yanking it out the instant gateVisible flips. Without
         this wrapper, the gate's fixed overlay vanished and body scroll
         unlocked in the same frame the exit fade was supposed to start —
         the full-height page snapping into view under a still-locked
         scroll position is what actually read as the screen jumping. */}
      <AnimatePresence>
        {/* The loader mounts underneath the gate (z 199 vs 200), so the
           gate's wipe-up exit reveals it instead of the page. */}
        {phase === "gate" && <WelcomeGate key="gate" onEnter={handlePick} />}
        {phase === "loading" && (
          <Preloader key="loader" onDone={handleLoaded} destination={role ? DESTINATION[role] : undefined} />
        )}
      </AnimatePresence>
      <main className="relative">
        <Navbar />
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Services />
        <Contact />
        <Chatbot />
      </main>
    </MotionConfig>
  );
};

export default Index;
