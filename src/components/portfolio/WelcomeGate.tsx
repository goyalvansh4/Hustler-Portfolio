import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { HoppingBlink, type BlinkHandle } from "@/components/blink/HoppingBlink";
import { Blink } from "@/components/blink/Blink";
import { EASE_IN_OUT, prefersReducedMotion } from "@/lib/motion";
import type { StudentYear, Visitor } from "@/lib/visitor";
import { doors } from "@/data/story";
import "@/styles/intro.css";

const YEARS: { year: StudentYear; label: string }[] = [
  { year: 1, label: "1st year" },
  { year: 2, label: "2nd year" },
  { year: 3, label: "3rd year" },
  { year: 4, label: "4th year" },
];
const START = 2; // Blink waits on the middle step

/* The first screen: a staircase of answers. Every step is a real link to its
   section, so it works before the JavaScript arrives (see intro.css, :target).
   Once it has, the step someone picks opens up into the whole screen. */
export const WelcomeGate = ({ onPick }: { onPick: (visitor: Visitor) => void }) => {
  const [view, setView] = useState<"who" | "year">("who");
  const title = useRef<HTMLParagraphElement>(null);
  const asked = useRef(view);
  const flood = useRef<HTMLDivElement>(null);
  const steps = useRef<HTMLDivElement>(null);
  const blink = useRef<BlinkHandle>(null);
  const standing = useRef(START);
  const done = useRef(false);

  /* His spot on step i: the far end of the tread, clear of the step above. */
  const spotOn = useCallback((i: number) => {
    const step = steps.current?.children[i] as HTMLElement | undefined;
    if (!step) return null;
    /* Offsets ignore transforms, so this is right even mid-entrance. */
    return { x: step.offsetWidth - step.offsetHeight * 0.72, y: step.offsetTop + 2 };
  }, []);

  const hopTo = (i: number) => {
    const spot = spotOn(i);
    if (!spot || standing.current === i || done.current) return;
    standing.current = i;
    blink.current?.hop(spot);
  };

  useLayoutEffect(() => {
    if (view !== "who") return;
    const settle = () => { const spot = spotOn(standing.current); if (spot) blink.current?.place(spot); };
    settle();
    window.addEventListener("resize", settle);
    document.fonts?.ready.then(settle);
    return () => window.removeEventListener("resize", settle);
  }, [view, spotOn]);

  /* The step that was just pressed is gone, so focus goes to the new question:
     a screen reader reads it out, and Tab continues from there. */
  useEffect(() => {
    if (asked.current === view) return;
    asked.current = view;
    title.current?.focus({ preventScroll: true });
  }, [view]);

  const pick = useCallback((visitor: Visitor, from: Element | null) => {
    if (done.current) return;
    done.current = true;
    const sheet = flood.current;
    if (!sheet || !from || prefersReducedMotion()) return onPick(visitor);
    const r = from.getBoundingClientRect();
    sheet.hidden = false;
    sheet
      .animate(
        [
          { clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px 0 round 0 ${r.height / 2}px ${r.height / 2}px 0)` },
          { clipPath: "inset(0 0 0 0 round 0)" },
        ],
        { duration: 520, easing: EASE_IN_OUT, fill: "forwards" },
      )
      .finished.then(() => onPick(visitor), () => {});
  }, [onPick]);

  const choose = useCallback((i: number) => {
    const el = steps.current?.children[i] ?? null;
    if (view === "year") return pick({ role: "student", year: YEARS[i].year }, el);
    const door = doors[i];
    if (door.role === "student") setView("year");
    else pick({ role: door.role }, el);
  }, [view, pick]);

  /* Number keys pick a step, Escape steps back or skips. */
  useEffect(() => {
    const count = view === "who" ? doors.length : YEARS.length;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= count) choose(n - 1);
      else if (e.key === "Escape") { if (view === "year") setView("who"); else choose(doors.length - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, choose]);

  const onStep = (i: number) => ({
    style: { "--i": i } as CSSProperties,
    onClick: (e: MouseEvent) => { e.preventDefault(); choose(i); },
    onPointerEnter: () => hopTo(i),
    onFocus: () => hopTo(i),
  });

  return (
    <div className="gate" data-world="ink" data-view={view} role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="gate__head">
        <p className="gate__name">Vansh Gupta, Software Developer at Digital Umbrella</p>
        <p ref={title} id="gate-title" className="gate__title display" tabIndex={-1} key={view}>
          {view === "who" ? "Who’s visiting?" : "Which year?"}
        </p>
        {view === "who" ? (
          <p className="gate__lead">Pick a step and I’ll take you straight to the good part.</p>
        ) : (
          <button className="gate__lead link" onClick={() => { standing.current = START; setView("who"); }}>Not a student? Go back</button>
        )}
      </div>

      {view === "who" ? (
        <div className="stairs">
          <div ref={steps}>
            {doors.map((door, i) => (
              <a key={door.role} href={door.href} className="stair" {...onStep(i)}>
                <span className="stair__label display">{door.label}</span>
                <span className="stair__hint">{door.hint}</span>
              </a>
            ))}
          </div>
          <HoppingBlink ref={blink} className="stairs__blink" />
        </div>
      ) : (
        <div className="stairs stairs--years">
          <div ref={steps}>
            {YEARS.map(({ year, label }, i) => (
              <a key={year} href="#for-you" className="stair" {...onStep(i)}>
                <span className="stair__label display">{label}</span>
                <span className="stair__blink"><Blink stage={year} /></span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div ref={flood} className="gate__flood" data-world="deep" hidden />
    </div>
  );
};
