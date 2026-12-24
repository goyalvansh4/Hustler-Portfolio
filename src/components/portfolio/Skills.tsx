import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { HoppingBlink, type BlinkHandle } from "@/components/blink/HoppingBlink";
import { prefersReducedMotion, wait, watchVisibility } from "@/lib/motion";
import { bedrock, layers } from "@/data/story";
import { Title } from "./Title";
import "@/styles/dig.css";

/* ready → broken → digging → fixed → done, and round again. */
type Phase = "ready" | "broken" | "digging" | "fixed" | "done";

const BUG_AT = 2; // the cache
const DIG_MS = 640;
const READ_MS = 1350;
const CLIMB_MS = 1100;
const TAKEOVER = ["wheel", "touchmove", "pointerdown", "keydown"];

const BUTTON: Record<Phase, string> = {
  ready: "Buy it",
  broken: "Out of stock",
  digging: "I’m on it",
  fixed: "Try again",
  done: "Order placed",
};

const Mug = () => (
  <svg viewBox="0 0 160 130" aria-hidden>
    <g className="shop__mug">
      <path d="M112 50h10a20 20 0 0 1 0 40h-12" fill="none" stroke="var(--strong)" strokeWidth="13" strokeLinecap="round" />
      <path d="M34 28h80v66a26 26 0 0 1-26 26H60a26 26 0 0 1-26-26Z" fill="var(--strong)" />
      <path d="M34 28h80v14H34Z" fill="var(--deep)" />
      <path d="M62 66h26M56 82h38" stroke="var(--tint)" strokeWidth="9" strokeLinecap="round" />
    </g>
  </svg>
);

const Bug = () => (
  <svg className="bug" viewBox="0 0 40 48" aria-hidden>
    <path d="M20 16L7 9M20 24H4M20 32L7 40M20 16L33 9M20 24H36M20 32L33 40M16 8L12 2M24 8L28 2" stroke="#dba654" strokeWidth="3" strokeLinecap="round" />
    <rect x="11" y="7" width="18" height="34" rx="9" fill="#c2713a" />
    <rect x="11" y="7" width="18" height="12" rx="6" fill="#dba654" />
  </svg>
);

const Skills = () => {
  const [phase, setPhase] = useState<Phase>("ready");
  const [live, setLive] = useState(false); // on screen: the bug only walks then
  const [here, setHere] = useState(-1); // the layer he is in
  const [found, setFound] = useState(0); // findings shown so far
  const [shaft, setShaft] = useState({ depth: 0, ms: 0 }); // depth in px, and how long it takes to get there
  const section = useRef<HTMLElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const shop = useRef<HTMLDivElement>(null);
  const blink = useRef<BlinkHandle>(null);
  const run = useRef(0);

  /* Feet positions: the grass is y = 0, each floor sits just above the next layer. */
  const spot = useCallback((layer: number) => {
    const rows = ground.current?.querySelectorAll<HTMLElement>(".layer");
    const hole = rows?.[0]?.querySelector<HTMLElement>(".layer__hole");
    if (!rows || !hole) return { x: 0, y: 0 };
    const row = rows[layer];
    return { x: hole.offsetLeft + hole.offsetWidth * 0.48, y: row ? row.offsetTop + row.offsetHeight - 14 : 2 };
  }, []);

  useLayoutEffect(() => {
    const settle = () => blink.current?.place(spot(-1));
    settle();
    const ro = new ResizeObserver(() => run.current % 2 === 0 && settle());
    if (ground.current) ro.observe(ground.current);
    return () => ro.disconnect();
  }, [spot]);

  useEffect(() => {
    const unwatch = section.current ? watchVisibility(section.current, setLive) : undefined;
    return () => { unwatch?.(); run.current = -1; };
  }, []);

  const send = async () => {
    /* Odd while he is working, even when he is back on the grass. */
    const id = ++run.current;
    const gone = () => run.current !== id;

    setPhase("broken");
    setFound(0);
    if (prefersReducedMotion()) {
      setFound(layers.length);
      setPhase("fixed");
      run.current++;
      return;
    }
    await blink.current?.act("oops", 950);
    if (gone()) return;
    setPhase("digging");

    /* Keep him on screen, until the visitor does anything else. */
    let follow = true;
    const letGo = () => { follow = false; };
    TAKEOVER.forEach((type) => window.addEventListener(type, letGo, { once: true, passive: true }));

    for (let i = 0; i < layers.length; i++) {
      const to = spot(i);
      setHere(i);
      setShaft({ depth: to.y + 14, ms: DIG_MS });
      if (follow) ground.current?.querySelectorAll(".layer")[i]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      await blink.current?.glide(to, { mood: "dig", ms: DIG_MS });
      if (gone()) return;
      setFound(i + 1);
      setHere(-1);
      if (i === BUG_AT) await blink.current?.act("happy", READ_MS + 200);
      else await wait(READ_MS);
      if (gone()) return;
    }

    if (follow) shop.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    /* The ground closes behind him on the way up. */
    setShaft({ depth: 0, ms: CLIMB_MS });
    await blink.current?.glide(spot(-1), { mood: "dash", ms: CLIMB_MS });
    TAKEOVER.forEach((type) => window.removeEventListener(type, letGo));
    if (gone()) return;
    run.current++;
    setPhase("fixed");
  };

  const press = () => {
    if (phase === "ready" || phase === "done") send();
    else if (phase === "fixed") { setPhase("done"); blink.current?.act("happy", 1800); }
  };
  const busy = phase === "broken" || phase === "digging";

  return (
    <section ref={section} id="skills" className="dig" data-world="tint" data-live={live || undefined}>
      <div className="wrap dig__surface">
        <header>
          <Title>The bug is never where you see it.</Title>
          <p className="lead" data-enter="rise">
            When a bug lives one layer deeper, I follow it. Try to buy the mug, and mini me will show you how that works.
          </p>
        </header>
        <div ref={shop} className="shop" data-enter="grow" data-world="paper" data-phase={phase}>
          <Mug />
          <p className="shop__line"><span>Enamel mug</span><span>₹349</span></p>
          <button className="btn" onClick={press} aria-disabled={busy || undefined}>{BUTTON[phase]}</button>
        </div>
      </div>

      <div ref={ground} className="dig__ground" style={{ "--dug": `${shaft.depth}px`, "--dig-time": `${shaft.ms}ms` } as CSSProperties}>
        <div className="dig__shaft" aria-hidden />
        <ol>
          {layers.map((layer, i) => (
            <li key={layer.id} className="layer" data-world={layer.world} data-here={here === i || undefined} data-found={found > i || undefined}>
              <div className="wrap layer__row">
                <div className="layer__text" data-enter="slide">
                  <h3 className="layer__name display">{layer.name}</h3>
                  <p className="layer__tools">{layer.tools.join(", ")}</p>
                  <p className="layer__finding" aria-hidden={found <= i}>{layer.finding}</p>
                </div>
                <div className="layer__hole" aria-hidden>
                  {i === BUG_AT && <Bug />}
                  <span className="dirt">{[0, 1, 2, 3, 4, 5].map((n) => <i key={n} style={{ "--n": n } as CSSProperties} />)}</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <HoppingBlink ref={blink} className="dig__blink" />
        <p className="sr-only" role="status">{found > 0 && `${layers[found - 1].name}: ${layers[found - 1].finding}`}</p>
      </div>

      <div className="dig__bedrock" data-world="ink">
        <div className="wrap"><p><strong>Under all four:</strong> {bedrock.join(", ")}.</p></div>
      </div>
    </section>
  );
};

export default Skills;
