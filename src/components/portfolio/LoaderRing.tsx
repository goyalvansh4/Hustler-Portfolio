import { useEffect, useRef } from "react";

/* Two lines with Hustler and Developer travelling between them. Every letter is
   placed by hand, because browsers disagree about text on a path. */

const SIZE = 400;
const MID = SIZE / 2;
const OUTER = 197;
const INNER = 139;
const BAND = 170; // where the middle of the letters runs
const FONT = 42;
const CAP = 0.7; // height of the capitals, in em
const TRACK = 9; // between letters

/** Radius of the opening, just under the inner line, as a share of the ring's width. */
export const RING_HOLE = (INNER - 2) / SIZE;

/* Advance widths of Anek Latin ExtraBold at 125%, in em. */
const WIDTH: Record<string, number> = { H: 0.859, u: 0.72, s: 0.62, t: 0.526, l: 0.317, e: 0.677, r: 0.504, D: 0.827, v: 0.669, o: 0.713, p: 0.743 };

const WORDS = ["Hustler", "Developer"];
const inked = [...WORDS.join("")].reduce((sum, c) => sum + WIDTH[c] * FONT + TRACK, 0);
/* What is left of the circle goes between the words, with a dot in the middle. */
const DOT_GAP = (2 * Math.PI * BAND - inked) / WORDS.length;

type Mark = { char: string; word: number; turn: number };
const marks: Mark[] = [];
let along = 0;
const turn = (at: number) => (at / BAND) * (180 / Math.PI);
WORDS.forEach((text, word) => {
  for (const char of text) {
    const width = WIDTH[char] * FONT + TRACK;
    marks.push({ char, word, turn: turn(along + width / 2) });
    along += width;
  }
  marks.push({ char: "", word, turn: turn(along + DOT_GAP / 2) });
  along += DOT_GAP;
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

/* The letters light up with the number, and the ring picks up speed. */
export const LoaderRing = ({ percent }: { percent: number }) => {
  const words = useRef<SVGSVGElement>(null);
  useEffect(() => {
    words.current?.getAnimations().forEach((a) => a.updatePlaybackRate(0.7 + 2 * (percent / 100) ** 2));
  }, [percent]);

  return (
    <div className="orbit__lens" aria-hidden>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="orbit__lines">
        <circle cx={MID} cy={MID} r={OUTER} className="orbit__line" />
        <circle cx={MID} cy={MID} r={INNER} className="orbit__track" />
        <circle cx={MID} cy={MID} r={INNER} className="orbit__fill" pathLength={100} strokeDasharray={`${percent} 101`} transform={`rotate(-90 ${MID} ${MID})`} />
        <circle cx={MID} cy={MID - INNER} r={9} className="orbit__head" transform={`rotate(${percent * 3.6} ${MID} ${MID})`} />
      </svg>
      <svg ref={words} viewBox={`0 0 ${SIZE} ${SIZE}`} className="orbit__words display">
        {marks.map(({ char, word, turn: deg }, i) => (
          <g key={i} data-lit={percent >= ((i + 1) / marks.length) * 100 || undefined} transform={`rotate(${deg.toFixed(2)} ${MID} ${MID})`}>
            {char
              ? <text x={MID} y={MID - BAND + (FONT * CAP) / 2} fontSize={FONT} textAnchor="middle" data-word={word}>{char}</text>
              : <circle cx={MID} cy={MID - BAND} r={6} />}
          </g>
        ))}
      </svg>
    </div>
  );
};
