// Client-side login throttle for /admin (convenience lock, not real security).
export const MAX_ATTEMPTS = 5;
export const BASE_LOCK_MS = 30_000;
export type Guard = { fails: number; level: number; until: number };

/** Apply a failed attempt: every MAX_ATTEMPTS failures locks for BASE_LOCK_MS * 2^level. */
export function registerFail(g: Guard, now: number): Guard {
  const fails = g.fails + 1;
  if (fails >= MAX_ATTEMPTS) return { fails: 0, level: g.level + 1, until: now + BASE_LOCK_MS * 2 ** g.level };
  return { ...g, fails };
}
export const emptyGuard: Guard = { fails: 0, level: 0, until: 0 };
