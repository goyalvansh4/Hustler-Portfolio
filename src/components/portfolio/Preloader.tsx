import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Blink } from "@/components/blink/Blink";
import { FALL, prefersReducedMotion, RISE } from "@/lib/motion";
import { chapters } from "@/data/story";
import { LoaderGlow, LoaderRing, RING_HOLE } from "./LoaderRing";
import "@/styles/intro.css";

const TURN = 3200; // one full turn of the ring, and the least it takes to reach 100
const SLOW_AFTER = 1600; // extra wait before we admit the network is slow
const GIVE_UP = 9000; // open anyway: the words are already there
const HOLD = 700; // long enough to see the 100 and read the word that lands with it
const SPARKS = [0, 1, 2, 3, 4, 5];

/* The loading screen. The number is honest: it never runs ahead of what has
   really arrived. At 100 the ring opens like a lens onto the page. */
export const Preloader = ({
  loaded,
  onReveal,
  onDone,
}: {
  /** How much of the page behind has arrived, 0 to 1. */
  loaded: () => number;
  /** The ring is about to open: last chance to position the page. */
  onReveal: () => void;
  onDone: () => void;
}) => {
  const [percent, setPercent] = useState(0);
  const [slow, setSlow] = useState(false);
  const [exit, setExit] = useState<"ready" | "lift">();
  const [zoom, setZoom] = useState(1);
  const ring = useRef<HTMLDivElement>(null);
  const skater = useRef<HTMLDivElement>(null);
  const skipped = useRef(false);

  useEffect(() => {
    let raf = 0;
    let timer: ReturnType<typeof setTimeout>;
    let shown = 0;
    const start = performance.now();
    let last = start;
    const count = (now: number) => {
      const time = Math.max(0, now - start); // the first frame can be stamped before we started
      const paced = skipped.current || prefersReducedMotion() ? 1 : time / TURN;
      const goal = time > GIVE_UP ? 1 : Math.min(1, paced, loaded());
      shown = Math.min(goal, shown + (Math.max(0, now - last) / 1000) * 2.5);
      last = now;
      setPercent(Math.floor(shown * 100));
      setSlow(time > TURN + SLOW_AFTER);
      if (shown < 1) raf = requestAnimationFrame(count);
      else timer = setTimeout(() => setExit("ready"), skipped.current ? 120 : HOLD);
    };
    raf = requestAnimationFrame(count);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") skipped.current = true; };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); window.removeEventListener("keydown", onKey); };
  }, [loaded]);

  /* The scrollbar is back by now, so the page has its final width. Move it into
     position, wait until it has been drawn, then open the lens. */
  useEffect(() => {
    if (exit !== "ready") return;
    onReveal();
    const r = ring.current!.getBoundingClientRect();
    /* Large enough for the opening to clear every corner. */
    setZoom((Math.hypot(innerWidth, innerHeight) / 2 + 60) / (r.width * RING_HOLE));
    let last = performance.now();
    let calm = 0;
    const until = last + 700;
    const settle = (now: number) => {
      calm = now - last < 30 ? calm + 1 : 0;
      last = now;
      if (calm >= 3 || now > until) setExit("lift");
      else raf = requestAnimationFrame(settle);
    };
    let raf = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(raf);
  }, [exit, onReveal]);

  const step = Math.min(chapters.length - 1, Math.floor((percent / 100) * chapters.length));
  const chapter = chapters[step];

  /* Every new year he jumps, and lands in more colour. */
  useEffect(() => {
    const el = skater.current;
    if (!el || step === 0 || prefersReducedMotion()) return;
    el.classList.add("is-hopping");
    const jump = el.animate(
      [{ transform: "none", easing: RISE }, { transform: "translateY(-34%)", easing: FALL }, { transform: "none" }],
      { duration: 430 },
    );
    const land = () => el.classList.remove("is-hopping");
    jump.finished.then(land, land);
    return () => jump.cancel();
  }, [step]);

  return (
    <div
      className="story"
      data-world="deep"
      data-exit={exit}
      style={{ "--p": percent / 100, "--zoom": zoom, "--hole": RING_HOLE } as CSSProperties}
      role="progressbar"
      aria-label="Loading the page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      onAnimationEnd={(e) => { if (e.animationName === "iris") onDone(); }}
    >
      <div className="story__stage">
        <div ref={ring} className="orbit">
          <div className="orbit__curtain" aria-hidden />
          <div className="orbit__disc" aria-hidden />
          <LoaderGlow />
          {step > 0 && <div key={step} className="orbit__wave" aria-hidden />}
          <LoaderRing percent={percent} />
          <div className="orbit__sparks" aria-hidden>{SPARKS.map((n) => <i key={n} style={{ "--i": n } as CSSProperties} />)}</div>
          <div ref={skater} className="orbit__blink" data-facing="right"><Blink stage={chapter.stage} mood={percent === 100 ? "happy" : "dash"} /></div>
          <p className="orbit__percent display" aria-hidden>{percent}<span>%</span></p>
        </div>
        <p className="story__line" key={chapter.year}><strong>{chapter.year}</strong> {chapter.short}</p>
      </div>

      <div className="story__foot">
        <p className="story__note" aria-live="polite">
          {slow ? "Slow network, so I’m sending the words first. Pictures will catch up." : "Loading five years in three seconds."}
        </p>
        <button className="story__skip link" onClick={() => { skipped.current = true; }}>Skip</button>
      </div>
    </div>
  );
};
