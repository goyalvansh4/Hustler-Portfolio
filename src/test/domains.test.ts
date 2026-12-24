import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gd, hostOf, SITE_URL } from "@/data/site";
import { bioForAI, projects } from "@/data/profile";
import { studentGuide } from "@/data/story";

describe("domains", () => {
  it("builds addresses on the live domain", () => {
    expect(gd()).toBe("https://godevelopers.space/");
    expect(gd("labs")).toBe("https://labs.godevelopers.space/");
    expect(gd("contribute", "/contribute")).toBe("https://contribute.godevelopers.space/contribute");
    expect(hostOf(gd("labs"))).toBe("labs.godevelopers.space");
  });

  it("links only to https, and never to the old .online domain", () => {
    const links = [...projects.map((p) => p.link), ...Object.values(studentGuide).map((g) => g.href)];
    links.forEach((link) => expect(link).toMatch(/^https:\/\//));
    const everything = [...links, bioForAI, readFileSync("index.html", "utf8"), readFileSync("supabase/functions/chat-vansh/index.ts", "utf8")].join("\n");
    expect(everything).not.toContain("godevelopers.online");
  });

  /* Static files can't import SITE_URL, so they are checked instead. */
  it.each(["public/robots.txt", "public/sitemap.xml"])("%s uses SITE_URL", (file) => {
    const urls = readFileSync(file, "utf8").match(/https:\/\/(?!www\.sitemaps)[^\s<]+/g) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    urls.forEach((url) => expect(url.startsWith(`${SITE_URL}/`)).toBe(true));
  });

  it("lets the assistant accept calls from this site", () => {
    expect(readFileSync("supabase/functions/chat-vansh/index.ts", "utf8")).toContain(SITE_URL);
  });
});
