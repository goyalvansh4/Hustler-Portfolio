import { describe, expect, it } from "vitest";
import { briefCallUrl, briefMailto, briefText } from "@/lib/brief";

const CALL = "https://cal.com/someone/15min";

describe("project brief", () => {
  it("writes one sentence per answer, in order", () => {
    expect(briefText([1, 1, 0])).toBe("Hi Vansh,\n\nI need an online store. The designs are ready. I’d like to start this month.");
    expect(briefText([undefined, undefined, 2])).toBe("Hi Vansh,\n\nThere’s no rush.");
  });

  it("still opens an email when nothing was tapped", () => {
    const url = new URL(briefMailto("a@b.c", [undefined, undefined, undefined]));
    expect(url.searchParams.get("subject")).toBe("Project enquiry");
    expect(url.searchParams.get("body")).toBe("Hi Vansh,\n\n");
  });

  it("puts the need in the subject and survives special characters", () => {
    const url = new URL(briefMailto("a@b.c", [3, 2, 0]));
    expect(url.pathname).toBe("a@b.c");
    expect(url.searchParams.get("subject")).toBe("Project enquiry: API or backend");
    expect(url.searchParams.get("body")).toContain("It’s already live and needs work.");
  });

  it("hands the same words to the booking page", () => {
    expect(briefCallUrl(CALL, [undefined, undefined, undefined])).toBe(CALL);
    expect(new URL(briefCallUrl(CALL, [0, 0, undefined])).searchParams.get("notes")).toBe("I need a web app. It’s only an idea so far.");
  });
});
