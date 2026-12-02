import type { L, Project } from "@/data/projects";
import { ui } from "@/lib/i18n";

export const DEFAULT_PROJECT_MOCKUP = "/images/ai-engineering-mockup.webp";

export function coverOf(p: Project, _i: number) {
  return p.cover || DEFAULT_PROJECT_MOCKUP;
}

export function galleryOf(p: Project, _i: number): { src: string; caption: L }[] {
  if (p.gallery && p.gallery.length) return p.gallery;
  return (["ui", "arch", "output"] as const).map((k) => ({
    src: DEFAULT_PROJECT_MOCKUP,
    caption: ui[`shot_${k}`],
  }));
}
