import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Blink, type Mood } from "@/components/blink/Blink";
import { useMediaQuery } from "@/hooks/use-media-query";
import { approach, clamp, frameLoop, prefersReducedMotion } from "@/lib/motion";
import { LENS, monthSpans, ridgePath, ridgeTop, toBars, toHeights, when, type Bar } from "@/lib/ridge";
import { profile } from "@/data/profile";
/* A committed snapshot (npm run sync:github), so visitors never call GitHub. */
import activity from "@/data/github-activity.json";
import { Title } from "./Title";
import "@/styles/ridge.css";

const number = new Intl.NumberFormat("en-IN");
const contributions = (n: number) => (n === 0 ? "Day off" : `${number.format(n)} ${n === 1 ? "contribution" : "contributions"}`);

const Ridge = ({ bars, index, onIndex }: { bars: Bar[]; index: number; onIndex: (i: number) => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const runner = useRef<HTMLDivElement>(null);
  const paths = useRef<SVGGElement>(null);
  const target = useRef(index);
  const wake = useRef<() => void>(() => {});
  const [mood, setMood] = useState<Mood>("idle");
  const heights = useMemo(() => toHeights(bars), [bars]);
  const months = bars[bars.length - 1].month + 1;
  const [start] = useState(() => ({ "--x": ((index + 0.5) / bars.length) * 100, "--y": ridgeTop(heights[index]) }) as CSSProperties);

  /* Blink chases the chosen bar and the ridge swells under him as he passes. */
  useEffect(() => {
    const el = box.current;
    if (!el || !runner.current || !paths.current) return;
    const still = prefersReducedMotion();
    let x = target.current;
    let y = heights[x];
    let lift = 0;
    let dashing = false;
    const spans = monthSpans(bars);
    const swollen: boolean[] = [];

    const loop = frameLoop(el, (dt) => {
      const goal = target.current;
      const was = x;
      x = still ? goal : approach(x, goal, 7, dt);
      y = still ? heights[goal] : approach(y, heights[Math.round(clamp(x, 0, bars.length - 1))], 10, dt);
      const speed = (x - was) / Math.max(dt, 0.001) / bars.length; // chart widths per second
      const moving = Math.abs(goal - x) > 0.25;
      lift = still ? 0 : approach(lift, moving ? 13 : 5, 6, dt);

      const { style, dataset } = runner.current!;
      style.setProperty("--x", `${((x + 0.5) / bars.length) * 100}`);
      style.setProperty("--y", `${ridgeTop(y) - lift - (moving && !still ? 4 : 0)}`);
      style.setProperty("--tilt", `${clamp(speed * 26, -16, 16)}deg`);
      if (Math.abs(speed) > 0.02) dataset.facing = speed < 0 ? "left" : "right";
      const over = (m: number) => { const [a, z] = spans[m]; return x > a - LENS && x < z + LENS; };
      [...paths.current!.children].forEach((path, m) => {
        const now = over(m);
        if (now || swollen[m]) path.setAttribute("d", ridgePath(bars, heights, m, x, lift));
        swollen[m] = now;
      });

      if (moving !== dashing) { dashing = moving; setMood(moving && !still ? "dash" : "idle"); }
      return moving || Math.abs(lift - 5) > 0.05;
    });
    wake.current = loop.wake;
    return loop.stop;
  }, [bars, heights]);

  useEffect(() => { target.current = index; wake.current(); }, [index]);

  const onHover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    onIndex(clamp(Math.floor(((e.clientX - r.left) / r.width) * bars.length), 0, bars.length - 1));
  };

  return (
    <div ref={box} className="ridge" data-enter="draw" style={{ "--bars": bars.length } as CSSProperties} onPointerMove={onHover}>
      <svg viewBox={`0 0 ${bars.length} 100`} preserveAspectRatio="none" className="ridge__bars" aria-hidden>
        <g ref={paths}>
          {Array.from({ length: months }, (_, m) => (
            <path key={m} d={ridgePath(bars, heights, m)} data-on={m === bars[index].month || undefined} />
          ))}
        </g>
      </svg>
      <div ref={runner} className="ridge__blink" style={start}><div><Blink mood={mood} /></div></div>
      <input
        type="range"
        min={0}
        max={bars.length - 1}
        value={index}
        onChange={(e) => onIndex(Number(e.target.value))}
        aria-label="Pick a day in the last year"
        aria-valuetext={`${contributions(bars[index].count)}, ${when(bars[index])}`}
      />
    </div>
  );
};

const Activity = () => {
  /* A phone has fewer pixels than a year has days, so it gets weeks. */
  const daily = useMediaQuery("(min-width: 820px)");
  const bars = useMemo(() => toBars(activity.from, activity.counts, daily ? 1 : 7), [daily]);
  const best = useMemo(() => bars.reduce((top, b, i) => (b.count > bars[top].count ? i : top), 0), [bars]);
  const [picked, setPicked] = useState<{ of: Bar[]; index: number } | null>(null);
  const index = picked?.of === bars ? picked.index : best;
  const bar = bars[index];

  return (
    <section id="activity" className="year-ridge" data-world="deep">
      <div className="wrap year-ridge__top">
        <header>
          <Title>{`${activity.activeDays} days out of ${activity.totalDays}.`}</Title>
          <p className="lead" data-enter="rise">
            A year of commits, reviews and pull requests on <a className="link" href={profile.socials.github} target="_blank" rel="noreferrer">GitHub</a>.
            {" "}<span className="can-hover">Move along the ridge and mini me skates to that day.</span>
            <span className="no-hover">Drag along the ridge and mini me skates to that week.</span>
          </p>
        </header>
        <div className="year-ridge__day" data-enter="rise" aria-hidden>
          <p className="year-ridge__count display">{contributions(bar.count)}</p>
          <p className="year-ridge__date">{when(bar)}{index === best && !picked && ", my busiest"}</p>
        </div>
      </div>

      <Ridge key={bars.length} bars={bars} index={index} onIndex={(i) => setPicked({ of: bars, index: i })} />

      <div className="ridge__facts" data-world="ink">
        <dl className="wrap">
          <div data-enter="rise"><dt>contributions in a year</dt><dd className="display">{number.format(activity.total)}</dd></div>
          <div data-enter="rise"><dt>days in a row, at best</dt><dd className="display">{activity.longestStreak}</dd></div>
          <div data-enter="rise"><dt>repositories, mostly private</dt><dd className="display">{activity.reposContributedTo}</dd></div>
        </dl>
      </div>
    </section>
  );
};

export default Activity;
