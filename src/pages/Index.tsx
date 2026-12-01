import { useEffect, useRef, useState } from "react";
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

const Index = () => {
  /* "Who's visiting?" shows on every full page load. `?nointro` (or
     sessionStorage "intro-off") turns it off for tests and screenshots. */
  const [gateVisible, setGateVisible] = useState(() => {
    try {
      return !new URLSearchParams(window.location.search).has("nointro") &&
        sessionStorage.getItem("intro-off") !== "1";
    } catch {
      return true;
    }
  });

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

  const handleGateComplete = (role: VisitorRole) => {
    setVisitorRole(role);
    /* Always set — "Just looking" must land on top even if the browser
       restored an old scroll position on reload. */
    pendingTarget.current = ROLE_TARGET[role];
    setGateVisible(false);
  };

  return (
    /* reducedMotion="user" — every framer animation on the page respects
       the OS setting without each component checking it. */
    <MotionConfig reducedMotion="user">
      {/* AnimatePresence here (not just inside WelcomeGate) means React
         keeps this in the tree until its own exit animation completes,
         instead of yanking it out the instant gateVisible flips. Without
         this wrapper, the gate's fixed overlay vanished and body scroll
         unlocked in the same frame the exit fade was supposed to start —
         the full-height page snapping into view under a still-locked
         scroll position is what actually read as the screen jumping. */}
      <AnimatePresence>
        {gateVisible && <WelcomeGate key="gate" onEnter={handleGateComplete} />}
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
