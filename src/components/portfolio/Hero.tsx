import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { HoppingBlink, type BlinkHandle } from "@/components/blink/HoppingBlink";
import { fitText } from "@/lib/fit-text";
import { prefersReducedMotion, watchVisibility } from "@/lib/motion";
import { CTAS } from "@/data/cta";
import { OOULET } from "@/data/site";
import { Cta } from "./Cta";
import { useVisitor } from "@/lib/visitor";
import "@/styles/hero.css";

/* The name is the ground Blink walks on. `foot` is where his feet fit on each
   letter, as a fraction of its width. */
const LETTERS = [
  { char: "V", foot: 0.16 },
  { char: "A", foot: 0.5 },
  { char: "N", foot: 0.2 },
  { char: "S", foot: 0.52 },
  { char: "H", foot: 0.2 },
];
const START = 3;
const CAP_GAP = 0.03; // space above the capitals inside the letter box, in em
const IDLE_AFTER = 3600;

const NameStage = () => {
  const stage = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const blink = useRef<BlinkHandle>(null);
  const standing = useRef(START);
  const next = useRef<number | null>(null);
  const hopping = useRef(false);
  const lastTouch = useRef(0);
  const [lit, setLit] = useState<boolean[]>(() => LETTERS.map(() => false));

  const spotOn = useCallback((i: number) => {
    const letter = row.current?.children[i] as HTMLElement | undefined;
    if (!letter) return null;
    const fontSize = parseFloat(getComputedStyle(letter).fontSize);
    return { x: letter.offsetLeft + letter.offsetWidth * LETTERS[i].foot, y: letter.offsetTop + fontSize * CAP_GAP };
  }, []);

  /* One hop at a time. A new target replaces whatever was queued, so he always
     ends up where the pointer is now, not where it was. */
  const hopTo = useCallback(async (i: number) => {
    next.current = i;
    if (hopping.current) return;
    hopping.current = true;
    while (next.current !== null && next.current !== standing.current) {
      const target = next.current;
      const spot = spotOn(target);
      if (!spot || !blink.current) break;
      await blink.current.hop(spot, {
        onLand: () => {
          const letter = row.current?.children[target] as HTMLElement | undefined;
          letter?.animate(
            [{ transform: "scaleY(1)" }, { transform: "scaleY(0.88)", offset: 0.22 }, { transform: "scaleY(1.035)", offset: 0.6 }, { transform: "scaleY(1)" }],
            { duration: 420, easing: "ease-out" },
          );
          setLit((was) => (was[target] ? was : was.map((on, k) => on || k === target)));
        },
      });
      standing.current = target;
    }
    next.current = null;
    hopping.current = false;
  }, [spotOn]);

  useLayoutEffect(() => {
    const settle = () => {
      if (row.current) fitText(row.current);
      const spot = spotOn(standing.current);
      if (spot) blink.current?.place(spot);
    };
    settle();
    const ro = new ResizeObserver(settle);
    if (stage.current) ro.observe(stage.current);
    document.fonts?.ready.then(settle);
    return () => ro.disconnect();
  }, [spotOn]);

  /* Left alone, he wanders. */
  useEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion()) return;
    let timer = 0;
    const wander = () => {
      if (el.closest("[inert]")) return; // still behind the intro
      if (Date.now() - lastTouch.current > IDLE_AFTER && !hopping.current) {
        if (Math.random() < 0.35) blink.current?.act("hello", 1500);
        else hopTo((standing.current + 1 + Math.floor(Math.random() * (LETTERS.length - 1))) % LETTERS.length);
      }
    };
    const unwatch = watchVisibility(el, (visible) => {
      clearInterval(timer);
      if (visible) timer = window.setInterval(wander, IDLE_AFTER);
    });
    return () => { clearInterval(timer); unwatch(); };
  }, [hopTo]);

  /* All five coloured in: a small celebration, then a clean slate. */
  useEffect(() => {
    if (!lit.every(Boolean)) return;
    blink.current?.act("happy", 1600);
    const t = setTimeout(() => setLit(LETTERS.map(() => false)), 2600);
    return () => clearTimeout(t);
  }, [lit]);

  const nearest = (clientX: number) => {
    const letters = [...(row.current?.children ?? [])];
    const gaps = letters.map((el) => { const r = el.getBoundingClientRect(); return Math.abs(clientX - (r.left + r.width / 2)); });
    return gaps.indexOf(Math.min(...gaps));
  };
  const follow = (e: PointerEvent) => {
    lastTouch.current = Date.now();
    const letter = nearest(e.clientX);
    /* Tapping the letter he is on is tapping him. */
    if (e.type === "pointerdown" && letter === standing.current && !hopping.current) { navigator.vibrate?.(10); blink.current?.act(Math.random() < 0.5 ? "happy" : "hello", 1500); return; }
    if (e.pointerType === "mouse" || e.type === "pointerdown") hopTo(letter);
  };

  return (
    <div ref={stage} className="name-stage" onPointerMove={follow} onPointerDown={follow} aria-hidden>
      <p className="name-stage__hint" data-done={lit.some(Boolean) || undefined}>
        That’s mini me. <span className="can-hover">He follows your cursor.</span><span className="no-hover">Tap a letter, or tap him.</span>
      </p>
      <div ref={row} className="name-stage__row display" data-enter="letters">
        {LETTERS.map(({ char }, i) => <span key={char} style={{ "--i": i } as CSSProperties} data-lit={lit[i] || undefined}>{char}</span>)}
      </div>
      <HoppingBlink ref={blink} />
    </div>
  );
};

export const Hero = () => {
  const { primary, second } = CTAS[useVisitor()?.role ?? "explorer"];
  return (
    <section id="home" className="hero" data-world="paper">
      <div className="wrap hero__copy">
        <h1 className="hero__title display" data-enter="rise">I’m Vansh Gupta. I{"\u00a0"}build web products end to end.</h1>
        <p className="lead hero__lead" data-enter="rise">
          Full stack engineer at Digital Umbrella, Roorkee. I work on{" "}
          <a className="link" href={OOULET} target="_blank" rel="noreferrer">Ooulet</a>, a complete online store builder: the screen you tap,
          the API behind it and the database under both.
        </p>
        <div className="hero__cta" data-enter="rise">
          <Cta {...primary} />
          <Cta {...second} quiet />
        </div>
      </div>
      <NameStage />
    </section>
  );
};
