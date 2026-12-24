import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { THEMES, themeOf } from "@/lib/theme";

const script = readFileSync("index.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)![1];
const DAY = 86_400_000;

describe("daily colours", () => {
  it("gives each day the next palette and starts over after the last", () => {
    const week = Array.from({ length: THEMES.length + 1 }, (_, d) => themeOf(Date.UTC(2026, 11, 24) + d * DAY, 0));
    expect(new Set(week).size).toBe(THEMES.length);
    expect(week[THEMES.length]).toBe(week[0]);
  });

  it("changes at the reader's midnight, not at Greenwich's", () => {
    const midnight = Date.UTC(2026, 11, 23, 18, 30); // 00:00 on the 24th in India
    expect(themeOf(midnight - 1, -330)).not.toBe(themeOf(midnight, -330));
    expect(themeOf(midnight, -330)).toBe(themeOf(midnight + DAY - 1, -330));
  });

  it("agrees with the script in index.html", () => {
    const run = (saved: string | null, now: number) => {
      const root = { dataset: {} as Record<string, string> };
      class Clock { static now() { return now; } getTimezoneOffset() { return -330; } }
      new Function("document", "localStorage", "Date", script)({ documentElement: root }, { getItem: () => saved }, Clock);
      return root.dataset.theme;
    };
    for (let d = 0; d < 8; d++) expect(run(null, 1.8e12 + d * DAY)).toBe(themeOf(1.8e12 + d * DAY, -330));
    expect(run("lilac", 1.8e12)).toBe("lilac");
    expect(run("nonsense", 1.8e12)).toBe(themeOf(1.8e12, -330));
  });

  it("has the script's hash in the content security policy", () => {
    const hash = createHash("sha256").update(script.replace(/\r\n/g, "\n")).digest("base64");
    expect(readFileSync("vercel.json", "utf8")).toContain(`'sha256-${hash}'`);
  });
});
