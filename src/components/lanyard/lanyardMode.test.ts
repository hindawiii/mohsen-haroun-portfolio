import { describe, expect, it } from "vitest";
import { shouldUseStaticLanyard } from "./lanyardMode";

describe("lanyard static mode", () => {
  it("uses the static card when reduced motion is requested", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: true, saveData: false, webgl: true, hardwareConcurrency: 8 })).toBe(true);
  });
  it("uses the static card on limited hardware or without WebGL", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: true, deviceMemory: 4, hardwareConcurrency: 8 })).toBe(true);
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: false, hardwareConcurrency: 8 })).toBe(true);
  });
  it("keeps the interactive scene for capable devices", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: true, deviceMemory: 8, hardwareConcurrency: 8 })).toBe(false);
  });
});
