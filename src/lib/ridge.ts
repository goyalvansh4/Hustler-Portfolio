/* A year of GitHub days, shaped for drawing. Pure functions, tested in
   src/test/ridge.test.ts. */

const DAY = 86_400_000;

export type Bar = { from: Date; days: number; count: number; month: number };

/** One bar per `size` days, oldest first. `from` is an ISO date. */
export const toBars = (from: string, counts: number[], size = 1): Bar[] => {
  const start = Date.parse(`${from}T00:00:00Z`);
  const first = new Date(start);
  const bars: Bar[] = [];
  for (let i = 0; i < counts.length; i += size) {
    const slice = counts.slice(i, i + size);
    const date = new Date(start + i * DAY);
    bars.push({
      from: date,
      days: slice.length,
      count: slice.reduce((sum, n) => sum + n, 0),
      /* Months since the first bar, so December and the next December differ. */
      month: (date.getUTCFullYear() - first.getUTCFullYear()) * 12 + date.getUTCMonth() - first.getUTCMonth(),
    });
  }
  return bars;
};

/* Spelled out by hand: Node and browsers disagree on Intl punctuation, and one
   different comma would make React throw the prerendered section away. */
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Friday, 8 May 2026", or "Week of 3 May 2026". */
export const when = ({ from, days }: Bar) => {
  const date = `${from.getUTCDate()} ${MONTHS[from.getUTCMonth()]} ${from.getUTCFullYear()}`;
  return days === 1 ? `${WEEKDAYS[from.getUTCDay()]}, ${date}` : `Week of ${date}`;
};

/** Heights from 0 to 1 on a square-root scale, so a day with 8 is still visible
    next to a day with 84. */
export const toHeights = (bars: Bar[]) => {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return bars.map((b) => Math.sqrt(b.count / max));
};

/** First and last bar of every month. */
export const monthSpans = (bars: Bar[]) => {
  const spans: [number, number][] = [];
  bars.forEach(({ month }, i) => { if (spans[month]) spans[month][1] = i; else spans[month] = [i, i]; });
  return spans;
};

export const LENS = 9; // bars on either side that rise with him

/** How much the ridge swells at bar `i` when he is over `focus`. */
export const swell = (i: number, focus: number) => {
  const d = Math.abs(i - focus) / LENS;
  return d >= 1 ? 0 : (1 - d * d) ** 2;
};

/** Where a bar of this height ends, in a chart 100 units tall. The rest is sky. */
export const ridgeTop = (height: number) => 98 - height * 62;

/** SVG path data for one month: a vertical stroke per bar, in a box that is
    `bars.length` wide and 100 tall. */
export const ridgePath = (bars: Bar[], heights: number[], month: number, focus = 0, lift = 0) => {
  let d = "";
  for (let i = 0; i < bars.length; i++) {
    if (bars[i].month !== month) continue;
    const top = ridgeTop(heights[i]) - swell(i, focus) * lift;
    d += `M${i + 0.5} 100V${Math.round(top * 10) / 10}`;
  }
  return d;
};
