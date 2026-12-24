import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion";

/* Four palettes, one for each day in turn, or the one the reader picked. The
   colours are in index.css under [data-theme]; the script in index.html sets the
   attribute before the first paint, and this file has to agree with it. */
export const THEMES = [
  { id: "copper", label: "Copper" },
  { id: "oxblood", label: "Oxblood" },
  { id: "lilac", label: "Lilac" },
  { id: "vermilion", label: "Vermilion" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];

const KEY = "theme";
const known = (id: unknown): id is ThemeId => THEMES.some((t) => t.id === id);

/** The palette of a day, in the reader's own time zone. */
export const themeOf = (now: number, zoneOffset: number): ThemeId =>
  THEMES[Math.floor((now / 60_000 - zoneOffset) / 1440) % THEMES.length].id;
const today = () => themeOf(Date.now(), new Date().getTimezoneOffset());

const saved = () => {
  try {
    const id = localStorage.getItem(KEY);
    return known(id) ? id : null;
  } catch {
    return null;
  }
};

type State = { theme: ThemeId; daily: boolean };
const SERVER: State = { theme: "copper", daily: true };
const read = (): State => { const id = saved(); return { theme: id ?? today(), daily: !id }; };
let state = typeof window === "undefined" ? SERVER : read();
const listeners = new Set<() => void>();

const apply = () => {
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--ink").trim());
};
if (typeof window !== "undefined") apply();

/** `null` goes back to a new palette every day. The change spreads from `from`. */
export const setTheme = (id: ThemeId | null, from?: Element) => {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch { /* private mode: it lasts until the page is closed */ }
  const before = state.theme;
  state = { theme: id ?? today(), daily: !id };
  listeners.forEach((notify) => notify());
  if (state.theme === before) return;
  if (!document.startViewTransition || prefersReducedMotion() || !from) return apply();

  const r = from.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready
    .then(() => document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 620, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
    ))
    .catch(() => { /* a second tap skipped it */ });
};

export const useTheme = () =>
  useSyncExternalStore(
    (notify) => { listeners.add(notify); return () => listeners.delete(notify); },
    () => state,
    () => SERVER,
  );
