import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HoppingBlink, type BlinkHandle } from "@/components/blink/HoppingBlink";
import { fitText } from "@/lib/fit-text";
import { clamp, prefersReducedMotion, watchVisibility } from "@/lib/motion";
import { CTAS } from "@/data/cta";
import { now } from "@/data/story";
import { scrollToId } from "@/lib/smooth-scroll";
import { Cta } from "./Cta";
import { useVisitor } from "@/lib/visitor";
import "@/styles/hero.css";

/* The name is the ground Blink walks on. `foot` is where his feet fit on each
   letter, as a fraction of its width, and `says` is what he tells you there. */
const LETTERS = [
  { char: "V", foot: 0.16, says: "V is for Vansh, Software Developer at Digital Umbrella." },
  { char: "A", foot: 0.5, says: "A is for API. And the screen above it, and the database below." },
  { char: "N", foot: 0.2, says: "N is for now: building Ooulet, mostly its backend, some frontend too." },
  { char: "S", foot: 0.52, says: "S is for shipped: eight products, all online." },
  { char: "H", foot: 0.2, says: "H is for Hustlers, the community I helped start." },
];
const START = 3;
const CAP_GAP = 0.03; // space above the capitals inside the letter box, in em
const IDLE_AFTER = 5200; // time to read what he says
const SPELLED = "And that spells Vansh. Nice to meet you!";
const HINT = (
  <>Hi, I’m mini Vansh. <span className="can-hover">Move along my name</span><span className="no-hover">Tap the letters</span> to get to know me.</>
);

/* His speech bubble: beside him where there is room, above his head on phones. */
const Bubble = ({ x, children }: { x: number | null; children: ReactNode }) => {
  const box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    const stage = el?.parentElement;
    if (!el || !stage || x === null) return;
    const { paddingLeft, paddingRight } = getComputedStyle(el.parentElement!.querySelector(".name-stage__edge")!);
    const [left, right] = [parseFloat(paddingLeft), stage.clientWidth - parseFloat(paddingRight)];
    const half = stage.querySelector<HTMLElement>(".hopper__face")!.offsetWidth * 0.42;
    const beside = stage.clientWidth >= 560;
    const onRight = right - x > x - left;
    el.dataset.side = !beside ? "above" : onRight ? "right" : "left";
    el.style.maxWidth = `${Math.min(280, !beside ? right - left : (onRight ? right - x : x - left) - half)}px`;
    const width = el.offsetWidth;
    const at = !beside ? clamp(x - width / 2, left, right - width) : onRight ? x + half : x - half - width;
    el.style.left = `${at}px`;
    el.style.setProperty("--tail", `${clamp(x - at, 22, width - 22)}px`);
    el.dataset.placed = "";
  });
  return <p ref={box} className="bubble"><span className="bubble__in">{children}</span></p>;
};

/** Sends him to a letter from outside the stage. */
type StageHandle = { visit: (letter: number) => void };

const NameStage = forwardRef<StageHandle>((_, ref) => {
  const stage = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const blink = useRef<BlinkHandle>(null);
  const standing = useRef(START);
  const next = useRef<number | null>(null);
  const hopping = useRef(false);
  const lastTouch = useRef(0);
  const [lit, setLit] = useState<boolean[]>(() => LETTERS.map(() => false));
  const [line, setLine] = useState<ReactNode>(HINT);
  const [bubbleX, setBubbleX] = useState<number | null>(null);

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
          setLine(LETTERS[target].says);
          setBubbleX(spot.x);
          setLit((was) => (was[target] ? was : was.map((on, k) => on || k === target)));
        },
      });
      standing.current = target;
    }
    next.current = null;
    hopping.current = false;
  }, [spotOn]);

  useImperativeHandle(ref, () => ({
    visit: (letter) => { lastTouch.current = Date.now(); hopTo(letter); },
  }), [hopTo]);

  useLayoutEffect(() => {
    const settle = () => {
      if (row.current) fitText(row.current);
      const spot = spotOn(standing.current);
      if (!spot) return;
      blink.current?.place(spot);
      setBubbleX(spot.x);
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
    /* After the last letter's own line has been read. */
    const t = setTimeout(() => { setLine(SPELLED); setLit(LETTERS.map(() => false)); }, 2800);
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
      <span className="name-stage__edge" />
      <div ref={row} className="name-stage__row display" data-enter="letters">
        {LETTERS.map(({ char }, i) => <span key={char} style={{ "--i": i } as CSSProperties} data-lit={lit[i] || undefined}>{char}</span>)}
      </div>
      <Bubble x={bubbleX}>{line}</Bubble>
      <HoppingBlink ref={blink} />
    </div>
  );
});
NameStage.displayName = "NameStage";

/* Three answers before anyone has to ask. Pointing at one sends mini Vansh to the
   letter that tells more about it. */
const VISITS = [0, 2, 4];
const Now = ({ onPoint }: { onPoint: (letter: number) => void }) => (
  <ul className="now" aria-label="What I do now">
    {now.map(({ label, name, detail, href }, i) => {
      const internal = href.startsWith("#");
      const Arrow = internal ? ArrowDown : ArrowUpRight;
      return (
        <li key={name} data-enter="rise">
          <a
            href={href}
            className="now__item"
            {...(internal
              ? { onClick: (e: MouseEvent) => { e.preventDefault(); scrollToId(href.slice(1)); } }
              : { target: "_blank", rel: "noreferrer" })}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") onPoint(VISITS[i]); }}
            onFocus={() => onPoint(VISITS[i])}
          >
            <span className="now__label">{label} </span>
            <span className="now__name display">{name}</span>
            <span className="now__detail"><span className="sr-only">. </span>{detail}</span>
            <span className="now__arrow" aria-hidden><Arrow size={20} /></span>
            {!internal && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        </li>
      );
    })}
  </ul>
);

export const Hero = () => {
  const { primary, second } = CTAS[useVisitor()?.role ?? "explorer"];
  const stage = useRef<StageHandle>(null);
  return (
    <section id="home" className="hero" data-world="paper">
      <div className="wrap hero__copy">
        <h1 className="hero__title display" data-enter="rise">I’m Vansh{"\u00a0"}Gupta. I{"\u00a0"}build web products end to end.</h1>
        <Now onPoint={(letter) => stage.current?.visit(letter)} />
        <div className="hero__cta" data-enter="rise">
          <Cta {...primary} />
          <Cta {...second} quiet />
        </div>
      </div>
      <NameStage ref={stage} />
    </section>
  );
};
