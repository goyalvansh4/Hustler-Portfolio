import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });

/** "14:05" in Roorkee. Null until mounted, because the prerendered page cannot
    know what time it will be read. */
export const useIndiaTime = () => {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    tick();
    /* Line up with the minute, then tick once a minute. */
    let every: ReturnType<typeof setInterval>;
    const first = setTimeout(() => { tick(); every = setInterval(tick, 60_000); }, (60 - new Date().getSeconds()) * 1000);
    return () => { clearTimeout(first); clearInterval(every); };
  }, []);
  return time;
};
