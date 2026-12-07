import { describe, expect, it } from "vitest";
import { shouldShowScrollTop } from "./scroll";

describe("smart scroll-to-top visibility", () => {
  it("stays hidden before about one screen of scrolling", () => {
    expect(shouldShowScrollTop(0, 800, false)).toBe(false);
    expect(shouldShowScrollTop(700, 800, false)).toBe(false);
  });
  it("appears after about one screen", () => {
    expect(shouldShowScrollTop(900, 800, false)).toBe(true);
  });
  it("hides while the footer button is on screen", () => {
    expect(shouldShowScrollTop(5000, 800, true)).toBe(false);
  });
});
