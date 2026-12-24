import { lazy, Suspense, type ComponentType } from "react";
import { watchVisibility } from "./motion";

/* Sections below the fold are prerendered to HTML, so they are readable at
   once. Their JavaScript waits until someone scrolls near, or until the intro
   asks for everything. React keeps the server HTML in place in the meantime. */

const loaders: (() => Promise<unknown>)[] = [];
let release: () => void = () => {};
const released = new Promise<void>((resolve) => { release = resolve; });

/** Start every section now, along with anything else that has to be there.
    Returns how much of it has arrived, from 0 to 1. One that fails counts too:
    its words are already on the page. */
export const loadAllSections = (...alongside: (Promise<unknown> | undefined)[]) => {
  release();
  const parts = [...loaders.map((load) => load()), ...alongside];
  let arrived = 0;
  const count = () => { arrived++; };
  parts.forEach((part) => Promise.resolve(part).then(count, count));
  return () => arrived / parts.length;
};

const nearScreen = (id: string) =>
  new Promise<void>((resolve) => {
    const el = document.getElementById(id);
    if (!el) return resolve();
    const stop = watchVisibility(el, (visible) => { if (visible) { stop(); resolve(); } }, "600px 0px");
  });

export const lazySection = (id: string, load: () => Promise<{ default: ComponentType }>) => {
  loaders.push(load);
  const Section = lazy(async () => {
    if (!import.meta.env.SSR) await Promise.race([released, nearScreen(id)]);
    return load();
  });
  const Lazy = () => <Suspense fallback={null}><Section /></Suspense>;
  Lazy.displayName = `Lazy(${id})`;
  return Lazy;
};
