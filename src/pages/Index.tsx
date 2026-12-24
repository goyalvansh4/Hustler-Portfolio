import { useCallback, useEffect, useRef, useState } from "react";
import { scrollToId, setScrollLocked, startSmoothScroll } from "@/lib/smooth-scroll";
import { LANDING, setVisitor, type Visitor } from "@/lib/visitor";
import { loadAllSections } from "@/lib/lazy-section";
import { startEntrances } from "@/lib/enter";
import { WelcomeGate } from "@/components/portfolio/WelcomeGate";
import { Preloader } from "@/components/portfolio/Preloader";
import { Page } from "./Page";

type Intro = { phase: "gate" } | { phase: "story"; loaded: () => number } | { phase: "off" };

/* A deep link, or ?nointro, goes straight to the content. The intro itself
   leaves a #section in the address, so a reload never asks twice. */
const wantsPage = () => new URLSearchParams(location.search).has("nointro") || location.hash.length > 1;

/* Hoisted so an intro state change never re-renders the page underneath. */
const page = <Page />;

const Index = () => {
  const [intro, setIntro] = useState<Intro>({ phase: "gate" });
  const landing = useRef("home");
  const main = useRef<HTMLDivElement>(null);
  const covered = intro.phase !== "off";

  useEffect(() => {
    if (wantsPage()) { setIntro({ phase: "off" }); startEntrances({ keepVisible: true }); }
    return startSmoothScroll();
  }, []);

  /* Nothing under the intro should be reachable by keyboard or screen reader. */
  useEffect(() => {
    main.current?.toggleAttribute("inert", covered);
    setScrollLocked(covered);
  }, [covered]);

  const onPick = useCallback((visitor: Visitor) => {
    landing.current = LANDING[visitor.role];
    setVisitor(visitor);
    setIntro({ phase: "story", loaded: loadAllSections(document.fonts?.ready) });
  }, []);

  const onReveal = useCallback(() => {
    main.current?.removeAttribute("inert");
    setScrollLocked(false);
    scrollToId(landing.current, { immediate: true });
    startEntrances({ delay: 420 }); // when the ring has begun to open
    history.replaceState(history.state, "", `#${landing.current}`);
    /* Keyboard and screen reader users continue from where they landed. */
    const section = document.getElementById(landing.current);
    section?.setAttribute("tabindex", "-1");
    section?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      {intro.phase === "gate" && <WelcomeGate onPick={onPick} />}
      {intro.phase === "story" && (
        <Preloader loaded={intro.loaded} onReveal={onReveal} onDone={() => setIntro({ phase: "off" })} />
      )}
      <div ref={main}>{page}</div>
    </>
  );
};

export default Index;
