import { describe, expect, it } from "vitest";
import { shouldShowScrollTop } from "./scroll";

describe("smart scroll-to-top visibility", () => {
  it("stays hidden at 350px and appears only after crossing it", () => {
    expect(shouldShowScrollTop(0)).toBe(false);
    expect(shouldShowScrollTop(350)).toBe(false);
    expect(shouldShowScrollTop(351)).toBe(true);
  });
});
