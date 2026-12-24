import { useRef } from "react";
import clsx from "clsx";
import { useLive } from "./useLive";
import "./blink.css";

/* Blink: the small Vansh. He is there at once as a picture, and comes to life in
   3D when the page has loaded (useLive.ts). The stages are the years of the story;
   his hoodie takes on more of its colour with each. */
export type Stage = 1 | 2 | 3 | 4 | 5;
export type Mood = "idle" | "happy" | "hello" | "dig" | "dash" | "sleep" | "oops";

type Props = {
  stage?: Stage;
  mood?: Mood;
  /** Head only, for avatars. */
  portrait?: boolean;
  className?: string;
};

export const Blink = ({ stage = 5, mood = "idle", portrait = false, className }: Props) => {
  const ref = useRef<HTMLSpanElement>(null);
  useLive(ref);
  return <span ref={ref} className={clsx("blink", portrait && "blink--portrait", className)} data-stage={stage} data-mood={mood} aria-hidden><i /></span>;
};
