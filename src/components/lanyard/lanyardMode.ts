export type LanyardCapabilities = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
};

/** Respect explicit motion/data preferences and actual graphics support, not device age. */
export function shouldUseStaticLanyard(c: LanyardCapabilities): boolean {
  return c.reducedMotion || c.saveData || !c.webgl;
}

/** Match the screen's pixel density for sharp card text, capped at 2 (1.5 on limited hardware). */
export function lanyardDpr(c: Pick<LanyardCapabilities, "deviceMemory" | "hardwareConcurrency">, devicePixelRatio: number): number {
  const limited = (c.deviceMemory !== undefined && c.deviceMemory <= 4) || (c.hardwareConcurrency !== undefined && c.hardwareConcurrency <= 4);
  return Math.max(1, Math.min(devicePixelRatio, limited ? 1.5 : 2));
}
