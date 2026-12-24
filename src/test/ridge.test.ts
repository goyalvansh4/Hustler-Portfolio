import { describe, expect, it } from "vitest";
import activity from "@/data/github-activity.json";
import { ridgePath, swell, toBars, toHeights, when } from "@/lib/ridge";

describe("GitHub ridge", () => {
  it("matches the snapshot it is drawn from", () => {
    const days = toBars(activity.from, activity.counts);
    expect(days).toHaveLength(activity.totalDays);
    expect(days.reduce((sum, d) => sum + d.count, 0)).toBe(activity.total);
    expect(days.filter((d) => d.count > 0)).toHaveLength(activity.activeDays);
    expect(days[days.length - 1].from.toISOString().slice(0, 10)).toBe(activity.to);
  });

  it("groups days into weeks without losing any", () => {
    const weeks = toBars("2026-01-01", [1, 2, 3, 4, 5, 6, 7, 8, 9], 7);
    expect(weeks.map((w) => [w.count, w.days])).toEqual([[28, 7], [17, 2]]);
  });

  it("keeps the same month in different years apart", () => {
    const bars = toBars("2025-12-31", Array(366).fill(1));
    expect(bars[0].month).toBe(0);
    expect(bars[365].month).toBe(12);
  });

  it("spells dates out", () => {
    const [day] = toBars("2026-05-08", [84]);
    expect(when(day)).toBe("Friday, 8 May 2026");
    expect(when({ ...day, days: 7 })).toBe("Week of 8 May 2026");
  });

  it("scales heights to the busiest bar, even for an empty year", () => {
    expect(toHeights(toBars("2026-01-01", [0, 21, 84]))).toEqual([0, 0.5, 1]);
    expect(toHeights(toBars("2026-01-01", [0, 0]))).toEqual([0, 0]);
  });

  it("swells under him and nowhere else", () => {
    expect(swell(10, 10)).toBe(1);
    expect(swell(10, 40)).toBe(0);
  });

  it("draws one stroke per bar of the month", () => {
    const bars = toBars("2026-01-30", [1, 1, 1, 1]);
    expect(ridgePath(bars, toHeights(bars), 0).match(/M/g)).toHaveLength(2);
    expect(ridgePath(bars, toHeights(bars), 1).match(/M/g)).toHaveLength(2);
  });
});
