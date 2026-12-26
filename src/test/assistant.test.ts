import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { experience, profile, projects } from "@/data/profile";
import { chapters, now, studentGuide } from "@/data/story";

/* The assistant runs on a server and can't import the site's data, so its brief
   is written by hand. This keeps the two saying the same thing. */
const brief = readFileSync("supabase/functions/chat-vansh/index.ts", "utf8").match(/const BIO = `([\s\S]*?)`;/)![1];
const bare = (url: string) => url.replace(/\/$/, "");
const links = [
  ...projects.map((p) => p.link),
  ...Object.values(studentGuide).map((g) => g.href),
  ...now.map((n) => n.href).filter((href) => !href.startsWith("#")),
  ...Object.values(profile.socials),
  profile.callUrl,
  profile.resumeUrl,
].map(bare);

describe("the assistant's brief", () => {
  it("knows his job, every employer and every project", () => {
    expect(brief).toContain(`${profile.role} at ${profile.company}`);
    expect(brief).toContain(profile.email);
    experience.forEach((job) => expect(brief).toContain(job.company));
    projects.forEach((p) => expect(brief).toContain(`${p.title} — ${bare(p.link)}`));
  });

  it("describes his work on Ooulet the way he does: the company's product, mostly backend, no mobile work", () => {
    expect(brief).toContain("Digital Umbrella is the company; Ooulet (https://ooulet.com) is its product, an e-commerce website builder app");
    expect(brief).toContain("mostly backend");
    expect(brief).toContain("He does not do mobile app development");
    const site = JSON.stringify([now, chapters, experience]) + readFileSync("index.html", "utf8");
    expect(brief + site).not.toMatch(/android/i);
  });

  it("has every link on the site, and none that isn't on it", () => {
    links.forEach((link) => expect(brief).toContain(link));
    const given = [...brief.matchAll(/https:\/\/[^\s)]+/g)].map(([url]) => url.replace(/[.,;/]+$/, ""));
    given.filter((url) => url !== "https:").forEach((url) => expect(links).toContain(url));
  });

  it("only uses the live GoDevelopers domain", () => {
    expect(brief.match(/godevelopers\.(?!space)\w+/gi)).toBeNull();
  });
});
