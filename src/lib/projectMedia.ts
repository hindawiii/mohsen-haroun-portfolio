import type { L, Project } from "@/data/projects";
import { ui } from "@/lib/i18n";
import { projectShot, type ShotKind } from "@/lib/placeholders";

export function coverOf(p: Project, i: number) { return p.cover || projectShot(p.name.en, i, "ui"); }
export function galleryOf(p: Project, i: number): { src: string; caption: L }[] {
  if (p.gallery && p.gallery.length) return p.gallery;
  return (["ui", "arch", "output"] as ShotKind[]).map((k) => ({ src: projectShot(p.name.en, i, k), caption: ui[`shot_${k}`] }));
}
