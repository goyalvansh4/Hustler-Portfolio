import { useEffect, useState } from "react";

/* Vansh's local time, ticking. A live clock says "there's a real person
   in a real place" in a way a static "UTC+5:30" never does — and it tells
   a recruiter in another timezone whether now is a reasonable hour. */
const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const useIndiaTime = () => {
  const [time, setTime] = useState(() => fmt.format(new Date()));

  useEffect(() => {
    /* Align the first tick to the next minute boundary, then tick every
       60s — no need to re-render once a second for minute precision. */
    let interval: ReturnType<typeof setInterval>;
    const align = setTimeout(() => {
      setTime(fmt.format(new Date()));
      interval = setInterval(() => setTime(fmt.format(new Date())), 60_000);
    }, (60 - new Date().getSeconds()) * 1000);

    return () => { clearTimeout(align); clearInterval(interval); };
  }, []);

  return time;
};

/* Working hours are a courtesy signal, not a promise. */
const isAwake = (hhmm: string) => {
  const h = Number(hhmm.slice(0, 2));
  return h >= 9 && h < 24;
};

export const LocalTime = ({ showStatus = true }: { showStatus?: boolean }) => {
  const time = useIndiaTime();
  const awake = isAwake(time);

  return (
    <span className="inline-flex items-center gap-2">
      <span className="tnum text-foreground/85">{time}</span>
      <span className="text-muted-foreground/50">IST</span>
      {showStatus && (
        <>
          <span className="h-2.5 w-px bg-border-strong" />
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                awake ? "bg-primary animate-pulse" : "bg-muted-foreground/40"
              }`}
            />
            <span className="text-muted-foreground/70">
              {awake ? "probably awake" : "asleep"}
            </span>
          </span>
        </>
      )}
    </span>
  );
};

/* Compact variant for tight rails (hero meta line, gate footer). */
export const LocalTimeInline = () => {
  const time = useIndiaTime();
  return (
    <span className="tnum">
      {time} <span className="text-muted-foreground/50">IST</span>
    </span>
  );
};
