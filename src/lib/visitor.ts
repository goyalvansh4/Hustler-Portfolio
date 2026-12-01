import { useSyncExternalStore } from "react";

/* Who picked what on the welcome screen. Drives where the page lands and
   which call-to-action leads. Remembered per browser as a convenience
   only — everything still works if storage is blocked. */
export type VisitorRole = "recruiter" | "client" | "developer" | "explorer";

const KEY = "visitor-role";
const ROLES: VisitorRole[] = ["recruiter", "client", "developer", "explorer"];

const read = (): VisitorRole | null => {
  try {
    const v = localStorage.getItem(KEY) as VisitorRole | null;
    return v && ROLES.includes(v) ? v : null;
  } catch {
    return null;
  }
};

let current: VisitorRole | null = read();
const listeners = new Set<() => void>();

export const setVisitorRole = (role: VisitorRole) => {
  current = role;
  try { localStorage.setItem(KEY, role); } catch { /* storage blocked — in-memory still works */ }
  listeners.forEach((l) => l());
};

export const getVisitorRole = () => current;

export const useVisitorRole = () =>
  useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => current,
    () => null,
  );

/* Where each visitor lands after choosing. */
export const ROLE_TARGET: Record<VisitorRole, string> = {
  recruiter: "experience",
  client: "services",
  developer: "projects",
  explorer: "home",
};
