import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { THEMES } from "@/lib/theme";

/* Every [data-world] in index.css is a background plus the text allowed on it.
   This reads the real stylesheet, so a colour can't be changed into something
   hard to read without the test noticing. */
const css = readFileSync("src/index.css", "utf8");
const palettes = [...css.matchAll(/\[data-theme="(\w+)"\] {([^}]*)}/g)].map(([, name, body]) => ({ name, body }));
const worlds = palettes.flatMap(({ name: palette, body }) => {
  const token = (name: string) => body.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))![1];
  return [...css.matchAll(/\[data-world="(\w+)"\]\s*{\s*--bg: var\(--(\w+)\); --fg: var\(--(\w+)\); --accent: var\(--(\w+)\);/g)].map(([, name, bg, fg, accent]) => ({ name: `${palette} ${name}`, bg: token(bg), fg: token(fg), accent: token(accent) }));
});

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v * t + b[i] * (1 - t));
const luminance = (c: number[]) => {
  const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("contrast", () => {
  it("finds every world in every palette", () => {
    expect(palettes.map((p) => p.name)).toEqual(THEMES.map((t) => t.id));
    expect(worlds.slice(0, 6).map((w) => w.name)).toEqual(["paper", "stone", "clay", "tint", "deep", "ink"].map((w) => `copper ${w}`));
    expect(worlds).toHaveLength(24);
  });

  it.each(worlds)("$name: main text is at least 15:1, quiet text at least 7:1", ({ bg, fg }) => {
    const [b, f] = [rgb(bg), rgb(fg)];
    expect(ratio(f, b)).toBeGreaterThanOrEqual(15);
    /* --fg-2 is 74% text colour. It also sits on --fill (8%) in a few places. */
    const quiet = mix(f, b, 0.74);
    expect(ratio(quiet, b)).toBeGreaterThanOrEqual(7);
    expect(ratio(quiet, mix(f, b, 0.08))).toBeGreaterThanOrEqual(4.5);
  });

  /* A hovered button is background-coloured text on the accent. */
  it.each(worlds)("$name: the accent reads at 4.5:1 or better", ({ bg, accent }) => {
    expect(ratio(rgb(accent), rgb(bg))).toBeGreaterThanOrEqual(4.5);
  });
});
