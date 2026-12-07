import { describe, expect, it } from "vitest";
import { lanyardDpr, shouldUseStaticLanyard } from "./lanyardMode";

describe("lanyard static mode", () => {
  it("uses the static card when reduced motion is requested", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: true, saveData: false, webgl: true, hardwareConcurrency: 8 })).toBe(true);
  });
  it("uses the static card without WebGL", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: false, hardwareConcurrency: 8 })).toBe(true);
  });
  it("uses the static card when Save-Data is enabled", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: true, webgl: true })).toBe(true);
  });
  it("keeps animation with 4GB memory", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: true, deviceMemory: 4 })).toBe(false);
  });
  it("keeps animation with four CPU threads", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: true, hardwareConcurrency: 4 })).toBe(false);
  });
  it("keeps the interactive scene for capable devices", () => {
    expect(shouldUseStaticLanyard({ reducedMotion: false, saveData: false, webgl: true, deviceMemory: 8, hardwareConcurrency: 8 })).toBe(false);
  });
});

describe("lanyard rendering budget", () => {
  it("renders a 3x phone at DPR 2 for sharp text", () => expect(lanyardDpr({ deviceMemory: 8, hardwareConcurrency: 8 }, 3)).toBe(2));
  it("caps limited hardware at 1.5", () => expect(lanyardDpr({ deviceMemory: 4, hardwareConcurrency: 4 }, 3)).toBe(1.5));
  it("never exceeds the screen density", () => expect(lanyardDpr({}, 1)).toBe(1));
});
