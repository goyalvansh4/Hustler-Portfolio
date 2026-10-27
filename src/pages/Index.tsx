import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { startSmoothScroll, setScrollLocked } from "@/lib/smooth-scroll";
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
  const [gateVisible, setGateVisible] = useState(
    () => sessionStorage.getItem("dev-zone-visited") !== "true"
  );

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
  useEffect(() => setScrollLocked(gateVisible), [gateVisible]);

  const handleGateComplete = () => {
    sessionStorage.setItem("dev-zone-visited", "true");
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
