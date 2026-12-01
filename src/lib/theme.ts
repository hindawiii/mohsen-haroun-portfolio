export type ThemeId = "obsidian" | "violet" | "emerald" | "titanium";
export type FontId = "tech" | "mono" | "editorial";
export type ThemeSettings = { preset: ThemeId; font: FontId; primary: string; accent: string };

type Palette = { background: string; card: string; muted: string; secondary: string; border: string; primary: string; accent: string; label: string; swatch: string[] };
export const themes: Record<ThemeId, Palette> = {
  obsidian: { label: "Obsidian Cyan", background: "oklch(0.15 0.018 265)", card: "oklch(0.18 0.02 265)", muted: "oklch(0.22 0.022 265)", secondary: "oklch(0.23 0.025 265)", border: "oklch(0.28 0.03 260)", primary: "#22c3e6", accent: "#2fd39a", swatch: ["#0f1420", "#22c3e6", "#2fd39a"] },
  violet: { label: "Midnight Violet", background: "oklch(0.14 0.03 290)", card: "oklch(0.18 0.035 290)", muted: "oklch(0.22 0.035 290)", secondary: "oklch(0.23 0.04 290)", border: "oklch(0.29 0.045 290)", primary: "#a78bfa", accent: "#f472b6", swatch: ["#140f22", "#a78bfa", "#f472b6"] },
  emerald: { label: "Emerald Cyber", background: "oklch(0.14 0.02 170)", card: "oklch(0.18 0.025 170)", muted: "oklch(0.22 0.025 170)", secondary: "oklch(0.23 0.03 170)", border: "oklch(0.29 0.035 170)", primary: "#34d399", accent: "#facc15", swatch: ["#0b1714", "#34d399", "#facc15"] },
  titanium: { label: "Titanium Mono", background: "oklch(0.16 0.004 260)", card: "oklch(0.2 0.004 260)", muted: "oklch(0.24 0.004 260)", secondary: "oklch(0.25 0.004 260)", border: "oklch(0.32 0.006 260)", primary: "#e5e7eb", accent: "#94a3b8", swatch: ["#17181b", "#e5e7eb", "#94a3b8"] },
};

export const fonts: Record<FontId, { label: string; sans: string; display: string; ar: string }> = {
  tech: { label: "Modern Tech", sans: '"Space Grotesk", system-ui, sans-serif', display: '"Space Grotesk", system-ui, sans-serif', ar: '"IBM Plex Sans Arabic", system-ui, sans-serif' },
  mono: { label: "Cyber Mono", sans: '"JetBrains Mono", ui-monospace, monospace', display: '"JetBrains Mono", ui-monospace, monospace', ar: '"IBM Plex Sans Arabic", system-ui, sans-serif' },
  editorial: { label: "Editorial Luxury", sans: '"Instrument Sans", system-ui, sans-serif', display: '"Fraunces", Georgia, serif', ar: '"Noto Kufi Arabic", system-ui, sans-serif' },
};

export const defaultTheme: ThemeSettings = { preset: "obsidian", font: "tech", primary: themes.obsidian.primary, accent: themes.obsidian.accent };

export function applyTheme(t: ThemeSettings) {
  const p = themes[t.preset] ?? themes.obsidian;
  const f = fonts[t.font] ?? fonts.tech;
  const s = document.documentElement.style;
  const set = (k: string, v: string) => s.setProperty(k, v);
  set("--background", p.background); set("--card", p.card); set("--popover", p.card);
  set("--muted", p.muted); set("--secondary", p.secondary); set("--sidebar-accent", p.muted);
  set("--border", p.border); set("--input", p.border);
  set("--primary", t.primary); set("--ring", t.primary); set("--accent", t.accent);
  set("--app-font", f.sans); set("--app-display", f.display); set("--app-font-ar", f.ar);
}
