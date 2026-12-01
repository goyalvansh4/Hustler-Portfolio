import { useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { fadeUp, reveal } from "@/lib/motion";
import activity from "@/data/github-activity.json";
import { profile } from "@/data/profile";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* "Consistency" is the one claim every portfolio makes and almost none
   prove. This one shows the receipts: a year of real GitHub activity from
   a committed snapshot (scripts/sync-github-activity.mjs), not a widget
   that calls GitHub from the visitor's browser. */

const DAY = 86_400_000;
const MOBILE_WEEKS = 26; // half a year on phones keeps cells tappable

const fmtDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const nf = new Intl.NumberFormat("en-IN");

type Cell = { date: Date; count: number; level: number } | null;

/* Levels from the data's own quartiles, so the scale stays meaningful
   whether a busy day is 8 contributions or 80. */
const useWeeks = () =>
  useMemo(() => {
    const start = new Date(`${activity.from}T00:00:00Z`);
    const nonZero = activity.counts.filter((c) => c > 0).sort((a, b) => a - b);
    const q = (p: number) => nonZero[Math.floor((nonZero.length - 1) * p)] ?? 1;
    const cuts = [q(0.25), q(0.5), q(0.75)];
    const levelOf = (c: number) => (c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);

    /* Pad the first week so rows line up with weekdays (Sun = row 0). */
    const cells: Cell[] = Array.from({ length: start.getUTCDay() }, () => null);
    activity.counts.forEach((count, i) => {
      cells.push({ date: new Date(start.getTime() + i * DAY), count, level: levelOf(count) });
    });
    const weeks: Cell[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return weeks;
  }, []);

const LEVEL_CLASS = [
  "bg-surface-3",
  "bg-primary/25",
  "bg-primary/45",
  "bg-primary/70",
  "bg-primary",
];

export const Activity = () => {
  const weeks = useWeeks();
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.3 });
  const [hover, setHover] = useState<{ date: Date; count: number } | null>(null);

  /* One delegated handler instead of 370 — pointerover covers mouse,
     pen and touch (a tap lights the cell under the finger). */
  const onPointerOver = (e: React.PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
    if (!el) return;
    const [w, d] = el.dataset.i!.split("-").map(Number);
    const cell = weeks[w]?.[d];
    if (cell) setHover({ date: cell.date, count: cell.count });
  };

  return (
    <motion.div {...reveal} variants={fadeUp} className="mt-5 lg:mt-6 panel panel-lit p-6 sm:p-9">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker">Proof of work</p>
          <h3 className="mt-3 t-2 font-bold leading-tight">
            Consistency, <span className="text-gradient">not bursts.</span>
          </h3>
        </div>
        <a
          href={profile.socials.github}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-1.5 self-start sm:self-auto font-mono text-[12px] text-muted-foreground hover:text-primary transition-colors min-h-[44px]"
        >
          github.com/{activity.login}
          <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>

      {/* Hero already carries the totals; here only what's new. */}
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-muted-foreground tnum">
        <span className="whitespace-nowrap"><b className="font-semibold text-foreground">{activity.longestStreak}-day</b> longest streak</span>
        <span className="whitespace-nowrap"><b className="font-semibold text-foreground">{activity.reposContributedTo}</b> repos</span>
        <span className="whitespace-nowrap">mostly private work</span>
      </p>

      {/* Heatmap. role="img" + label gives screen readers the summary;
          the 370 cells themselves are decorative. */}
      <div className="mt-6 overflow-hidden">
        <div
          ref={gridRef}
          role="img"
          aria-label={`${nf.format(activity.total)} GitHub contributions between ${activity.from} and ${activity.to}, active on ${activity.activeDays} of ${activity.totalDays} days.`}
          onPointerOver={onPointerOver}
          onPointerLeave={() => setHover(null)}
          className="flex gap-[3px] sm:gap-[3px] select-none"
        >
          {weeks.map((week, w) => {
            const first = week.find(Boolean);
            const showMonth = first && first.date.getUTCDate() <= 7;
            return (
              <div
                key={w}
                className={cn(
                  "flex flex-1 flex-col gap-[3px] min-w-0",
                  w < weeks.length - MOBILE_WEEKS && "hidden sm:flex"
                )}
              >
                <span className="h-4 text-[11px] font-medium leading-none text-muted-faint whitespace-nowrap" aria-hidden>
                  {showMonth ? fmtMonth.format(first!.date) : ""}
                </span>
                {Array.from({ length: 7 }, (_, d) => {
                  const cell = week[d];
                  return (
                    <span
                      key={d}
                      data-i={cell ? `${w}-${d}` : undefined}
                      aria-hidden
                      className={cn(
                        "block aspect-square w-full rounded-[2px] transition-[opacity,transform] duration-500 ease-out",
                        cell ? LEVEL_CLASS[cell.level] : "bg-transparent",
                        cell && "hover:ring-1 hover:ring-foreground/60",
                        inView ? "opacity-100 scale-100" : "opacity-0 scale-50"
                      )}
                      style={{ transitionDelay: inView ? `${Math.min(w * 14, 700)}ms` : "0ms" }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] text-muted-faint min-h-[1.25rem] tnum" aria-live="off">
          {hover ? (
            <>
              <span className="text-foreground tnum">{hover.count}</span>{" "}
              contribution{hover.count === 1 ? "" : "s"} · {fmtDay.format(hover.date)}
            </>
          ) : (
            <>Tap or hover a day · synced {fmtDay.format(new Date(`${activity.syncedAt}T00:00:00Z`))}</>
          )}
        </p>
        <div className="flex items-center gap-1.5 text-[12px] text-muted-faint" aria-hidden>
          Less
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={cn("h-2.5 w-2.5 rounded-[2px]", c)} />
          ))}
          More
        </div>
      </div>
    </motion.div>
  );
};
