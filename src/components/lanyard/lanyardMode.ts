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

/** Lower render resolution on phones and limited hardware without removing interaction. */
export function lanyardDpr(c: Pick<LanyardCapabilities, "deviceMemory" | "hardwareConcurrency">, coarsePointer: boolean): number {
  return coarsePointer || (c.deviceMemory !== undefined && c.deviceMemory <= 4) ||
    (c.hardwareConcurrency !== undefined && c.hardwareConcurrency <= 4) ? 1 : 1.5;
}
