import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/* Two lines with Hustler and Developer travelling between them, on opposite
   sides. Every letter is placed by hand, because browsers disagree about text on
   a path. */

const SIZE = 400;
const MID = SIZE / 2;
const OUTER = 197;
const INNER = 139;
const BAND = 172; // where the middle of the letters runs
const FONT = 47;
const CAP = 0.7; // height of the capitals, in em
const TRACK = 5; // between letters

/** Radius of the opening, just under the inner line, as a share of the ring's width. */
export const RING_HOLE = (INNER - 2) / SIZE;

/* Advance widths of Anek Latin ExtraBold at 125%, in em. */
const WIDTH: Record<string, number> = { H: 0.859, u: 0.72, s: 0.62, t: 0.526, l: 0.317, e: 0.677, r: 0.504, D: 0.827, v: 0.669, o: 0.713, p: 0.743 };

const WORDS = ["Hustler", "Developer"];
type Mark = { char: string; turn: number };
const turn = (at: number) => (at / BAND) * (180 / Math.PI);
const lengthOf = (text: string) => [...text].reduce((sum, c) => sum + WIDTH[c] * FONT + TRACK, 0);
const marksOf = (text: string): Mark[] => {
  let along = -lengthOf(text) / 2;
  return [...text].map((char) => {
    const width = WIDTH[char] * FONT + TRACK;
    along += width;
    return { char, turn: turn(along - width / 2) };
  });
};
/* A dot in the middle of each gap. */
const DOT = 90 + turn(lengthOf(WORDS[0]) - lengthOf(WORDS[1])) / 4;

/* One loop: a word drifts slowly across the top, upright, while it is read. Then
   the ring swings half a turn and brings the other one up. */
const LOOP = 4000;
const LEAN = 13; // degrees either side of upright
const READ = 0.38; // share of the loop spent on each word
const SWING = "cubic-bezier(0.65, 0, 0.35, 1)";
const spin = (deg: number, offset: number, easing = "linear") => ({ transform: `rotate(${deg}deg)`, offset, easing });
const TURNS = [spin(LEAN, 0), spin(-LEAN, READ, SWING), spin(LEAN - 180, 0.5), spin(-LEAN - 180, 0.5 + READ, SWING), spin(LEAN - 360, 1)];
const REST = 0.34; // the word that is upside down
const LIGHTS = WORDS.map((_, word) => {
  const [first, second] = word === 0 ? [1, REST] : [REST, 1];
  return [{ opacity: first, offset: 0 }, { opacity: first, offset: READ }, { opacity: second, offset: 0.5 }, { opacity: second, offset: 0.5 + READ }, { opacity: first, offset: 1 }];
});

const GLOW = 96; // px; it is only a blur, so a small picture stretched is enough

/* The light behind the ring. Painted once, by the processor: as a CSS gradient the
   graphics card had to prepare it first, and the loader froze for half a second. */
export const LoaderGlow = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ink = canvas.current?.getContext("2d", { willReadFrequently: true });
    if (!ink) return;
    const light = ink.createRadialGradient(GLOW / 2, GLOW / 2, 0, GLOW / 2, GLOW / 2, GLOW / 2);
    const colour = getComputedStyle(canvas.current!).color;
    /* Eased, so there is no visible edge. */
    for (let i = 0; i <= 8; i++) light.addColorStop(i / 8, colour.replace("rgb(", "rgba(").replace(")", `, ${(0.42 * (1 - i / 8) ** 1.6).toFixed(3)})`));
    ink.fillStyle = light;
    ink.fillRect(0, 0, GLOW, GLOW);
  }, []);
  return <canvas ref={canvas} width={GLOW} height={GLOW} className="orbit__glow" aria-hidden />;
};

/* It keeps turning for as long as it takes, and at 100 it always comes to rest
   with Developer upright. */
export const LoaderRing = ({ percent }: { percent: number }) => {
  const ring = useRef<SVGSVGElement>(null);
  const done = percent >= 100;

  useEffect(() => {
    const el = ring.current;
    if (!el || done || prefersReducedMotion()) return;
    const words = [...el.querySelectorAll("[data-word]")];
    const timing = { duration: LOOP, iterations: Infinity };
    const running = [el.animate(TURNS, timing), ...words.map((word, i) => word.animate(LIGHTS[i], timing))];
    return () => {
      /* Leave everything where it is, so the landing starts from there. */
      const { a, b } = new DOMMatrix(getComputedStyle(el).transform);
      el.style.transform = `rotate(${(Math.atan2(b, a) * 180) / Math.PI}deg)`;
      running.forEach((animation) => animation.cancel());
    };
  }, [done]);

  useEffect(() => {
    const el = ring.current;
    if (!el || !done || prefersReducedMotion()) return;
    const from = parseFloat(el.style.transform.slice("rotate(".length)) || 0;
    const to = from < 0 ? -180 : 180; // the short way round
    const landing = el.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: 480, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)", fill: "forwards" });
    return () => landing.cancel();
  }, [done]);

  return (
    <div className="orbit__lens" aria-hidden>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="orbit__lines">
        <circle cx={MID} cy={MID} r={OUTER} className="orbit__line" />
        <circle cx={MID} cy={MID} r={INNER} className="orbit__track" />
        <circle cx={MID} cy={MID} r={INNER} className="orbit__fill" pathLength={100} strokeDasharray={`${percent} 101`} transform={`rotate(-90 ${MID} ${MID})`} />
        <circle cx={MID} cy={MID - INNER} r={9} className="orbit__head" transform={`rotate(${percent * 3.6} ${MID} ${MID})`} />
      </svg>
      {/* Without motion the words simply change places halfway. */}
      <svg ref={ring} viewBox={`0 0 ${SIZE} ${SIZE}`} className="orbit__words display" data-top={percent < 50 ? 0 : 1} data-done={done || undefined}>
        {WORDS.map((text, word) => (
          <g key={text} data-word={word}>
            {marksOf(text).map(({ char, turn: deg }, i) => (
              <text key={i} x={MID} y={MID - BAND + (FONT * CAP) / 2} fontSize={FONT} textAnchor="middle" transform={`rotate(${(deg + word * 180).toFixed(2)} ${MID} ${MID})`}>{char}</text>
            ))}
          </g>
        ))}
        {[DOT, -DOT].map((deg) => <circle key={deg} cx={MID} cy={MID - BAND} r={6} transform={`rotate(${deg.toFixed(2)} ${MID} ${MID})`} />)}
      </svg>
    </div>
  );
};
