import type { VisitorRole } from "@/lib/visitor";
import { profile } from "./profile";

export type Action = { label: string; href: string };

const work: Action = { label: "See my work", href: "#projects" };
const resume: Action = { label: "Resume", href: profile.resumeUrl };
const call: Action = { label: "Book a call", href: profile.callUrl };

/** The visitor's answer on the way in decides which action leads. */
export const CTAS: Record<VisitorRole, { primary: Action; second: Action }> = {
  recruiter: { primary: resume, second: call },
  client: { primary: { label: "Start a project", href: "#for-you" }, second: call },
  student: { primary: { label: "Plan my year", href: "#for-you" }, second: work },
  developer: { primary: work, second: { label: "GitHub", href: profile.socials.github } },
  explorer: { primary: work, second: resume },
};
