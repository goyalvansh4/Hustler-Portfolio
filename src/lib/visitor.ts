import { useSyncExternalStore } from "react";

/* Who is reading. Picked on the way in, used to choose where they land, which
   button leads and which panel opens. Remembered per browser, and everything
   still works when storage is blocked. */
export type VisitorRole = "recruiter" | "client" | "student" | "developer" | "explorer";
export type StudentYear = 1 | 2 | 3 | 4;
export type Visitor = { role: VisitorRole; year?: StudentYear };

const KEY = "visitor";
const ROLES: VisitorRole[] = ["recruiter", "client", "student", "developer", "explorer"];

const read = (): Visitor | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Visitor | null;
    return saved && ROLES.includes(saved.role) ? saved : null;
  } catch {
    return null;
  }
};

let current = typeof window === "undefined" ? null : read();
const listeners = new Set<() => void>();

export const setVisitor = (visitor: Visitor) => {
  current = visitor;
  try { localStorage.setItem(KEY, JSON.stringify(visitor)); } catch { /* private mode */ }
  listeners.forEach((notify) => notify());
};

export const useVisitor = () =>
  useSyncExternalStore(
    (notify) => { listeners.add(notify); return () => listeners.delete(notify); },
    () => current,
    () => null,
  );

/** Section each visitor lands on. */
export const LANDING: Record<VisitorRole, string> = {
  recruiter: "experience",
  client: "for-you",
  student: "for-you",
  developer: "projects",
  explorer: "home",
};
