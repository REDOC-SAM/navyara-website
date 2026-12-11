import { describe, expect, it } from "vitest";
import { niceMax } from "./axis";

describe("niceMax", () => {
  it("rounds the chart's top up to a readable number", () => {
    expect(niceMax(0)).toBe(5);
    expect(niceMax(3)).toBe(5);
    expect(niceMax(7)).toBe(10);
    expect(niceMax(10)).toBe(10);
    expect(niceMax(13)).toBe(20);
    expect(niceMax(34)).toBe(50);
    expect(niceMax(120)).toBe(200);
    expect(niceMax(501)).toBe(1000);
  });
});
