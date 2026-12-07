import { useSyncExternalStore } from "react";
import { defaultProjects, type L, type Project } from "@/data/projects";
import { defaultTheme, type ThemeSettings } from "@/lib/theme";
import portraitAsset from "@/assets/mohsen-portrait.webp.asset.json";

export type Stat = { value: string; label: L };
export type SiteContent = {
  profile: { name: L; title: L; bio: L; email: string; github: string; linkedin: string; whatsapp: string; status: L; resumeUrl: string; initials: string };
  media: { avatar: string; heroPortrait: string; aboutPortrait: string };
  identityCard: { role: L };
  hero: { badge: L; headline: L; sub: L };
  stats: Stat[];
  skills: { group: L; items: string[] }[];
  ticker: string[];
  footer: { text: L; contactBlurb: L };
  theme: ThemeSettings;
  projects: Project[];
};

export const defaultContent: SiteContent = {
  profile: {
    name: { en: "Mohsen Haroun", ar: "محسن هارون" },
    title: { en: "AI & Full-Stack Engineer", ar: "مهندس ذكاء اصطناعي وتطبيقات ويب متكاملة" },
    bio: {
      en: "I design AI pipelines and full-stack products end to end — from data ingestion and LLM orchestration to fast, accessible interfaces. My focus is Arabic-first AI: speech, dialects, and real-world data.",
      ar: "أصمم خطوط الذكاء الاصطناعي والمنتجات المتكاملة من البداية للنهاية — من جمع البيانات وتنسيق النماذج اللغوية إلى واجهات سريعة وسهلة الوصول. تركيزي على ذكاء اصطناعي يخدم العربية أولاً: الكلام واللهجات والبيانات الواقعية.",
    },
    email: "mohsentiben@gmail.com",
    github: "https://github.com/hindawiii",
    linkedin: "",
    whatsapp: "https://wa.me/249900713251",
    status: { en: "Open to collaborations", ar: "متاح للتعاون" },
    resumeUrl: "",
    initials: "MH",
  },
  media: { avatar: "", heroPortrait: portraitAsset.url, aboutPortrait: portraitAsset.url },
  identityCard: { role: { en: "AI Engineer", ar: "مهندس ذكاء اصطناعي" } },
  hero: {
    badge: { en: "AI & Full-Stack Engineer", ar: "مهندس ذكاء اصطناعي وويب متكامل" },
    headline: { en: "Engineering intelligent systems for real-world Arabic data.", ar: "أبني أنظمة ذكية تفهم البيانات العربية الواقعية." },
    sub: {
      en: "From LLM pipelines and speech processing to production-grade web apps — built with clear architecture and measurable results.",
      ar: "من خطوط النماذج اللغوية ومعالجة الكلام إلى تطبيقات ويب جاهزة للإنتاج — بمعمارية واضحة ونتائج قابلة للقياس.",
    },
  },
  stats: [
    { value: "6+", label: { en: "Shipped & in-progress products", ar: "منتجات منجزة وقيد التطوير" } },
    { value: "3", label: { en: "Arabic-first AI systems", ar: "أنظمة ذكاء عربية أولاً" } },
    { value: "20+", label: { en: "Automated tests in Nadi", ar: "اختباراً آلياً في نادي" } },
    { value: "2", label: { en: "Languages, full RTL/LTR", ar: "لغتان بدعم كامل للاتجاهين" } },
  ],
  skills: [
    { group: { en: "AI & Data", ar: "الذكاء الاصطناعي والبيانات" }, items: ["Python", "PyTorch", "Gemini API", "Speech Recognition", "Web Scraping"] },
    { group: { en: "Frontend", ar: "الواجهات" }, items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Vite"] },
    { group: { en: "Backend & Infra", ar: "الخوادم والبنية" }, items: ["FastAPI", "Supabase", "PostgreSQL", "Docker", "WASM / FFmpeg"] },
    { group: { en: "Practices", ar: "الممارسات" }, items: ["System Design", "Testing", "CI/CD", "Accessibility", "i18n / RTL"] },
  ],
  ticker: ["Python", "TypeScript", "React", "Next.js", "FastAPI", "PyTorch", "Gemini API", "Supabase", "PostgreSQL", "Docker", "Tailwind CSS"],
  footer: {
    text: { en: "Built with care — architecture first.", ar: "صُنع بعناية — المعمارية أولاً." },
    contactBlurb: {
      en: "Have a project, research idea, or role in mind? Send a message and I'll reply within 48 hours.",
      ar: "لديك مشروع أو فكرة بحثية أو فرصة عمل؟ أرسل رسالة وسأرد خلال 48 ساعة.",
    },
  },
  theme: defaultTheme,
  projects: defaultProjects,
};

const KEY = "mh-content-v1";
const listeners = new Set<() => void>();
let cache: SiteContent | null = null;

/** Fill sections missing from older saved content with defaults. */
export function normalize(raw: Partial<SiteContent>): SiteContent {
  const d = defaultContent;
  return {
    ...d,
    ...raw,
    // Older saves stored an empty WhatsApp link before the real number existed.
    profile: { ...d.profile, ...raw.profile, whatsapp: raw.profile?.whatsapp || d.profile.whatsapp },
    media: { ...d.media, ...raw.media },
    identityCard: { ...d.identityCard, ...raw.identityCard, role: { ...d.identityCard.role, ...raw.identityCard?.role } },
    hero: { ...d.hero, ...raw.hero },
    footer: { ...d.footer, ...raw.footer },
    theme: { ...d.theme, ...raw.theme },
    stats: raw.stats ?? d.stats,
    skills: raw.skills ?? d.skills,
    ticker: raw.ticker ?? d.ticker,
    projects: raw.projects ?? d.projects,
  };
}

function read(): SiteContent {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? normalize(JSON.parse(raw) as Partial<SiteContent>) : defaultContent;
  } catch {
    cache = defaultContent;
  }
  return cache;
}
const emit = () => listeners.forEach((f) => f());

// ---- Undo history (in memory, grouped so a burst of typing is one step) ----
const history: SiteContent[] = [];
let lastPush = 0;
const histListeners = new Set<() => void>();
export const HISTORY_LIMIT = 50;

/** Returns false when the browser storage is full (e.g. too many large images). */
export function setContent(next: SiteContent, opts: { group?: boolean } = {}): boolean {
  const prev = read();
  const now = Date.now();
  if (!(opts.group !== false && now - lastPush < 900)) {
    history.push(prev);
    if (history.length > HISTORY_LIMIT) history.shift();
    histListeners.forEach((f) => f());
  }
  lastPush = now;
  cache = next;
  emit();
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
export function undo(): boolean {
  const prev = history.pop();
  if (!prev) return false;
  cache = prev;
  lastPush = 0;
  try { localStorage.setItem(KEY, JSON.stringify(prev)); } catch { /* keep in memory */ }
  emit();
  histListeners.forEach((f) => f());
  return true;
}
export function useHistoryCount() {
  return useSyncExternalStore(
    (f) => { histListeners.add(f); return () => histListeners.delete(f); },
    () => history.length,
    () => 0,
  );
}
export function resetContent() {
  setContent(defaultContent, { group: false });
  localStorage.removeItem(KEY);
}

function subscribe(f: () => void) {
  listeners.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { cache = null; f(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(f); window.removeEventListener("storage", onStorage); };
}

export function useContent(): SiteContent {
  return useSyncExternalStore(subscribe, read, () => defaultContent);
}

export function isValidContent(x: unknown): x is SiteContent {
  const c = x as SiteContent;
  return !!c && typeof c === "object" && !!c.profile && !!c.hero && Array.isArray(c.projects) && Array.isArray(c.skills);
}
