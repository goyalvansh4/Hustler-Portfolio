import type { CSSProperties } from "react";
import { chapters } from "@/data/story";

/* "202" stays put and the last digit rolls, like an odometer. Decorative: the
   year is always written out in the text next to it. */
export const YearRoll = ({ step, className = "" }: { step: number; className?: string }) => (
  <div className={`year display ${className}`} aria-hidden>
    202
    <span className="year__digit">
      <span style={{ "--step": step } as CSSProperties}>
        {chapters.map((c) => <span key={c.year}>{c.year.slice(-1)}</span>)}
      </span>
    </span>
  </div>
);
