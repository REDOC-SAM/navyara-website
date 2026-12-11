import { describe, expect, it } from "vitest";
import { STOP_COUNT, sectionProgress, stopBlend } from "./tour";

describe("stopBlend", () => {
  it("starts on the overview and ends on the last stop", () => {
    expect(stopBlend(0)).toMatchObject({ from: 0, to: 1, k: 0, nearest: 0 });
    expect(stopBlend(1)).toMatchObject({ from: STOP_COUNT - 2, to: STOP_COUNT - 1, k: 1, nearest: STOP_COUNT - 1 });
  });

  it("holds still near each stop and glides between them", () => {
    const step = 1 / (STOP_COUNT - 1);
    expect(stopBlend(step * 0.1).k).toBe(0); // just past stop 0: still holding
    expect(stopBlend(step * 0.5).k).toBeCloseTo(0.5); // halfway: mid-glide
    expect(stopBlend(step * 0.9).k).toBe(1); // nearly at stop 1: arrived
  });

  it("never moves backwards as you scroll down", () => {
    let last = -1;
    for (let p = 0; p <= 1; p += 0.01) {
      const { from, k } = stopBlend(p);
      expect(from + k).toBeGreaterThanOrEqual(last);
      last = from + k;
    }
  });

  it("clamps junk input", () => {
    expect(stopBlend(-3).nearest).toBe(0);
    expect(stopBlend(9).nearest).toBe(STOP_COUNT - 1);
    expect(stopBlend(Number.NaN).nearest).toBe(0);
  });
});

describe("sectionProgress", () => {
  it("is 0 at the top, 1 once the section has scrolled through, clamped outside", () => {
    expect(sectionProgress(0, 4000, 1000)).toBe(0);
    expect(sectionProgress(-1500, 4000, 1000)).toBe(0.5);
    expect(sectionProgress(-3000, 4000, 1000)).toBe(1);
    expect(sectionProgress(500, 4000, 1000)).toBe(0);
    expect(sectionProgress(-9000, 4000, 1000)).toBe(1);
  });

  it("handles a section no taller than the screen", () => {
    expect(sectionProgress(-100, 800, 1000)).toBe(0);
  });
});
