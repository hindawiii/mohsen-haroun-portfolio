import { describe, expect, it } from "vitest";
import { emptyGuard, registerFail } from "./adminGuard";

describe("admin login throttle", () => {
  it("does not lock before the 5th wrong attempt", () => {
    let g = emptyGuard;
    for (let i = 0; i < 4; i++) g = registerFail(g, 1000);
    expect(g.until).toBe(0);
    expect(g.fails).toBe(4);
  });
  it("locks for 30s on the 5th wrong attempt, then 60s on the next round", () => {
    let g = emptyGuard;
    for (let i = 0; i < 5; i++) g = registerFail(g, 1000);
    expect(g.until).toBe(31_000);
    for (let i = 0; i < 5; i++) g = registerFail(g, 50_000);
    expect(g.until).toBe(110_000);
  });
});
