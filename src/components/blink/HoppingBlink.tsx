import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import clsx from "clsx";
import { clamp, EASE_IN_OUT, FALL, prefersReducedMotion, RISE, wait } from "@/lib/motion";
import { Blink, type Mood, type Stage } from "./Blink";

/** Where his feet go, in pixels from the top-left of the positioned parent. */
export type Spot = { x: number; y: number };

export type BlinkHandle = {
  /** Put him somewhere without animating (first layout, resize). */
  place: (spot: Spot) => void;
  /** Hop there on a gravity arc. Resolves on landing. */
  hop: (spot: Spot, opts?: { onLand?: () => void }) => Promise<void>;
  /** Travel in a straight line in one mood: digging down, dashing up. */
  glide: (spot: Spot, opts: { mood: Mood; ms: number }) => Promise<void>;
  /** Hold a mood for a moment, then go back to idle. */
  act: (mood: Mood, ms?: number) => Promise<void>;
  face: (dir: "left" | "right") => void;
};

/* Three nested boxes: x, y and facing are separate transforms, so each can run
   on the compositor with its own easing. */
export const HoppingBlink = forwardRef<BlinkHandle, { stage?: Stage; rest?: Mood; className?: string }>(
  ({ stage, rest = "idle", className }, ref) => {
    const root = useRef<HTMLDivElement>(null);
    const xBox = useRef<HTMLDivElement>(null);
    const yBox = useRef<HTMLDivElement>(null);
    const squash = useRef<HTMLDivElement>(null);
    const at = useRef<Spot>({ x: 0, y: 0 });
    const [mood, setMood] = useState<Mood>("idle");

    useImperativeHandle(ref, () => {
      const face = (dir: "left" | "right") => { if (root.current) root.current.dataset.facing = dir; };

      const place = (spot: Spot) => {
        at.current = spot;
        if (root.current) root.current.dataset.placed = "";
        if (xBox.current) xBox.current.style.transform = `translateX(${spot.x}px)`;
        if (yBox.current) yBox.current.style.transform = `translateY(${spot.y}px)`;
      };

      const hop: BlinkHandle["hop"] = async (to, { onLand } = {}) => {
        const from = at.current;
        const distance = Math.hypot(to.x - from.x, to.y - from.y);
        const x = xBox.current;
        const y = yBox.current;
        if (!x || !y || distance < 2) return;
        if (Math.abs(to.x - from.x) > 4) face(to.x < from.x ? "left" : "right");
        if (prefersReducedMotion()) { place(to); onLand?.(); return; }

        /* Real arcs spend time in proportion to √height, so split the hop there. */
        const apex = Math.min(from.y, to.y) - clamp(distance * 0.32, 34, 120);
        const up = Math.sqrt(from.y - apex);
        const down = Math.sqrt(to.y - apex);
        const duration = clamp(300 + distance * 0.42, 340, 760);

        root.current?.classList.add("is-hopping");
        const moves = [
          x.animate([{ transform: `translateX(${from.x}px)` }, { transform: `translateX(${to.x}px)` }], { duration }),
          y.animate(
            [
              { transform: `translateY(${from.y}px)`, easing: RISE },
              { transform: `translateY(${apex}px)`, easing: FALL, offset: up / (up + down) },
              { transform: `translateY(${to.y}px)` },
            ],
            { duration },
          ),
        ];
        place(to);
        await Promise.all(moves.map((m) => m.finished)).catch(() => {});
        root.current?.classList.remove("is-hopping");
        onLand?.();
        if (root.current?.dataset.live === undefined) squash.current?.animate(
          [{ transform: "scale(1.1, 0.86)" }, { transform: "scale(0.97, 1.05)", offset: 0.45 }, { transform: "none" }],
          { duration: 320, easing: "ease-out" },
        );
      };

      const glide: BlinkHandle["glide"] = async (to, { mood: during, ms }) => {
        const from = at.current;
        setMood(during);
        place(to);
        if (!prefersReducedMotion()) {
          const timing = { duration: ms, easing: EASE_IN_OUT };
          await Promise.all([
            xBox.current?.animate([{ transform: `translateX(${from.x}px)` }, { transform: `translateX(${to.x}px)` }], timing).finished,
            yBox.current?.animate([{ transform: `translateY(${from.y}px)` }, { transform: `translateY(${to.y}px)` }], timing).finished,
          ]).catch(() => {});
        }
        setMood("idle");
      };

      const act: BlinkHandle["act"] = async (next, ms = 1200) => {
        setMood(next);
        await wait(ms);
        setMood("idle");
      };

      return { place, hop, glide, act, face };
    }, []);

    return (
      <div ref={root} className={clsx("hopper", className)} data-facing="right" aria-hidden>
        <div ref={xBox} className="hopper__x">
          <div ref={yBox} className="hopper__y">
            <div className="hopper__face">
              <div ref={squash} className="hopper__squash">
                <Blink stage={stage} mood={mood === "idle" ? rest : mood} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  },
);
HoppingBlink.displayName = "HoppingBlink";
