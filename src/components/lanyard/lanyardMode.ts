export type LanyardCapabilities = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
};

/** Keep the identity card usable without animation or a GPU-heavy first load. */
export function shouldUseStaticLanyard(c: LanyardCapabilities): boolean {
  return c.reducedMotion || c.saveData || !c.webgl ||
    (c.deviceMemory !== undefined && c.deviceMemory <= 4) ||
    (c.hardwareConcurrency !== undefined && c.hardwareConcurrency <= 4);
}
