export type Vec2 = { x: number; y: number };
type RopePoint = Vec2 & { previousX: number; previousY: number };
export type RopeState = { points: RopePoint[]; accumulator: number };

export const LANYARD_PHYSICS = {
  pointCount: 10,
  segmentLength: 0.265,
  anchor: { x: 0, y: 2.72 } satisfies Vec2,
  gravity: 7.2,
  damping: 0.988,
  constraintIterations: 7,
  fixedStep: 1 / 60,
  maxFrameDelta: 0.05,
} as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function clampDragTarget(target: Vec2): Vec2 {
  const { anchor, pointCount, segmentLength } = LANYARD_PHYSICS;
  const maxReach = (pointCount - 1) * segmentLength * 0.98;
  let x = clamp(target.x, -1.15, 1.15);
  let y = clamp(target.y, -0.15, anchor.y - 0.25);
  const dx = x - anchor.x;
  const dy = y - anchor.y;
  const distance = Math.hypot(dx, dy);
  if (distance > maxReach) {
    x = anchor.x + (dx / distance) * maxReach;
    y = anchor.y + (dy / distance) * maxReach;
  }
  return { x, y };
}

export function createRope(): RopeState {
  const { anchor, pointCount, segmentLength } = LANYARD_PHYSICS;
  return {
    accumulator: 0,
    points: Array.from({ length: pointCount }, (_, i) => {
      const x = anchor.x + Math.sin(i * 0.17) * 0.1;
      const y = anchor.y - i * segmentLength;
      return { x, y, previousX: x - (i === pointCount - 1 ? 0.025 : 0), previousY: y };
    }),
  };
}

function integrate(points: RopePoint[]) {
  const { gravity, damping, fixedStep } = LANYARD_PHYSICS;
  for (let i = 1; i < points.length; i += 1) {
    const point = points[i]!;
    const velocityX = (point.x - point.previousX) * damping;
    const velocityY = (point.y - point.previousY) * damping;
    point.previousX = point.x;
    point.previousY = point.y;
    point.x += velocityX;
    point.y += velocityY - gravity * fixedStep * fixedStep;
  }
}

function constrain(points: RopePoint[], dragTarget: Vec2 | null) {
  const { anchor, segmentLength, constraintIterations } = LANYARD_PHYSICS;
  const lastIndex = points.length - 1;
  for (let iteration = 0; iteration < constraintIterations; iteration += 1) {
    const first = points[0]!;
    first.x = anchor.x;
    first.y = anchor.y;
    for (let i = 0; i < lastIndex; i += 1) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.max(0.00001, Math.hypot(dx, dy));
      const correction = (distance - segmentLength) / distance;
      const aPinned = i === 0;
      const bPinned = i + 1 === lastIndex && dragTarget !== null;
      if (!aPinned && !bPinned) {
        a.x += dx * correction * 0.5;
        a.y += dy * correction * 0.5;
        b.x -= dx * correction * 0.5;
        b.y -= dy * correction * 0.5;
      } else if (aPinned && !bPinned) {
        b.x -= dx * correction;
        b.y -= dy * correction;
      } else if (!aPinned && bPinned) {
        a.x += dx * correction;
        a.y += dy * correction;
      }
    }
    if (dragTarget) {
      const last = points[lastIndex]!;
      last.x = dragTarget.x;
      last.y = dragTarget.y;
    }
  }
}

/** Fixed-step Verlet simulation; rendering never changes the physics outcome. */
export function advanceRope(rope: RopeState, delta: number, dragTarget: Vec2 | null = null) {
  const { fixedStep, maxFrameDelta } = LANYARD_PHYSICS;
  rope.accumulator += Math.min(Math.max(delta, 0), maxFrameDelta);
  const target = dragTarget ? clampDragTarget(dragTarget) : null;
  while (rope.accumulator >= fixedStep) {
    integrate(rope.points);
    constrain(rope.points, target);
    rope.accumulator -= fixedStep;
  }
}

export function ropeEnd(rope: RopeState): Vec2 {
  const point = rope.points[rope.points.length - 1]!;
  return { x: point.x, y: point.y };
}
