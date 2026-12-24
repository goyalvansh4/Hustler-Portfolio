import { useEffect, type RefObject } from "react";
import { prefersReducedMotion, watchVisibility } from "@/lib/motion";
import type { Live } from "./live";

/* The page starts with pictures of him. Once it has loaded, the 3D version comes
   in the background and takes over every copy that is on screen. Without WebGL,
   with data saver or with reduced motion, the pictures simply stay. */
let live: Live | null = null;
let asked = false;
const visible = new Set<HTMLElement>();

const saver = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
const pageLoaded = () => new Promise<void>((done) => {
  if (document.readyState === "complete") done();
  else window.addEventListener("load", () => done(), { once: true });
});

const bringToLife = async () => {
  if (asked || prefersReducedMotion() || saver()) return;
  asked = true;
  await pageLoaded();
  try {
    const { createLive } = await import("./live");
    live = await createLive(() => { live = null; });
    visible.forEach((el) => live?.add(el));
  } catch {
    /* No WebGL, or the model did not arrive. The pictures are enough. */
  }
};

export const useLive = (ref: RefObject<HTMLElement>) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    void bringToLife();
    const enter = () => { visible.add(el); live?.add(el); };
    const leave = () => { visible.delete(el); live?.remove(el); };
    const unwatch = watchVisibility(el, (seen) => {
      el.toggleAttribute("data-paused", !seen);
      if (seen) enter();
      else leave();
    });
    return () => { unwatch(); leave(); };
  }, [ref]);
};
