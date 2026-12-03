import { describe, expect, it } from "vitest";
import { advanceRope, clampDragTarget, createRope, LANYARD_PHYSICS, ropeEnd } from "./lanyardPhysics";

describe("lanyard Verlet rope", () => {
  it("keeps the anchor fixed and every segment at its intended length", () => {
    const rope = createRope();
    for (let i = 0; i < 240; i += 1) advanceRope(rope, 1 / 60);
    const first = rope.points[0]!;
    expect(first.x).toBe(LANYARD_PHYSICS.anchor.x);
    expect(first.y).toBe(LANYARD_PHYSICS.anchor.y);
    for (let i = 1; i < rope.points.length; i += 1) {
      const a = rope.points[i - 1]!;
      const b = rope.points[i]!;
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      expect(Math.abs(length - LANYARD_PHYSICS.segmentLength)).toBeLessThan(0.003);
    }
  });

  it("follows a clamped drag target and stays finite after release", () => {
    const rope = createRope();
    const requested = { x: 20, y: 0.4 };
    const target = clampDragTarget(requested);
    expect(Math.abs(target.x)).toBeLessThanOrEqual(1.15);
    for (let i = 0; i < 90; i += 1) advanceRope(rope, 1 / 60, requested);
    const dragged = ropeEnd(rope);
    expect(dragged.x).toBeCloseTo(target.x, 3);
    expect(dragged.y).toBeCloseTo(target.y, 3);
    for (let i = 0; i < 600; i += 1) advanceRope(rope, 1 / 60);
    for (const point of rope.points) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
    }
  });

  it("caps long frame gaps instead of exploding the simulation", () => {
    const rope = createRope();
    advanceRope(rope, 10);
    expect(rope.accumulator).toBeLessThan(LANYARD_PHYSICS.fixedStep);
    for (const point of rope.points) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
    }
  });
});
