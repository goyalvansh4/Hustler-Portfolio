import { describe, expect, it } from "vitest";
import { readDeltas, safeHref } from "@/lib/chat";

/** A body that arrives in exactly these pieces. */
const body = (...pieces: string[]) => {
  const encoder = new TextEncoder();
  const queue = pieces.map((p) => encoder.encode(p));
  return { getReader: () => ({ read: async () => (queue.length ? { done: false, value: queue.shift() } : { done: true, value: undefined }) }) } as unknown as ReadableStream<Uint8Array>;
};
const event = (content: string) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const collect = async (stream: ReadableStream<Uint8Array>) => { let out = ""; for await (const text of readDeltas(stream)) out += text; return out; };

describe("chat stream", () => {
  it("joins the pieces of an answer", async () => {
    expect(await collect(body(event("Hi "), event("there"), "data: [DONE]\n\n"))).toBe("Hi there");
  });

  it("copes with an event cut in half by the network", async () => {
    const whole = event("one piece");
    expect(await collect(body(whole.slice(0, 20), whole.slice(20)))).toBe("one piece");
  });

  it("skips keep-alives and broken lines", async () => {
    expect(await collect(body(": ping\n\n", "data: {oops\n", event("ok")))).toBe("ok");
  });

  it("stops at [DONE]", async () => {
    expect(await collect(body(event("a"), "data: [DONE]\n\n", event("b")))).toBe("a");
  });
});

describe("links written by the model", () => {
  it.each([
    ["https://labs.godevelopers.space", "https://labs.godevelopers.space"],
    ["labs.godevelopers.space", "https://labs.godevelopers.space"],
    ["mailto:a@b.c", "mailto:a@b.c"],
    ["javascript:alert(1)", null],
    ["data:text/html,hi", null],
    ["/admin", null],
    [undefined, null],
  ])("%s becomes %s", (raw, safe) => expect(safeHref(raw)).toBe(safe));
});
