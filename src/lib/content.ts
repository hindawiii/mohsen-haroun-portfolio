import { useSyncExternalStore } from "react";
import { defaultProjects, type L, type Project } from "@/data/projects";

export type SiteContent = {
  profile: { name: L; title: L; bio: L; email: string; github: string; status: L; resumeUrl: string };
  hero: { badge: L; headline: L; sub: L };
  skills: { group: L; items: string[] }[];
  ticker: string[];
  footer: { text: L; contactBlurb: L };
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
    status: { en: "Open to collaborations", ar: "متاح للتعاون" },
    resumeUrl: "",
  },
  hero: {
    badge: { en: "AI & Full-Stack Engineer", ar: "مهندس ذكاء اصطناعي وويب متكامل" },
    headline: { en: "Engineering intelligent systems for real-world Arabic data.", ar: "أبني أنظمة ذكية تفهم البيانات العربية الواقعية." },
    sub: {
      en: "From LLM pipelines and speech processing to production-grade web apps — built with clear architecture and measurable results.",
      ar: "من خطوط النماذج اللغوية ومعالجة الكلام إلى تطبيقات ويب جاهزة للإنتاج — بمعمارية واضحة ونتائج قابلة للقياس.",
    },
  },
  skills: [
    { group: { en: "AI & Data", ar: "الذكاء الاصطناعي والبيانات" }, items: ["Python", "PyTorch", "Gemini API", "Speech Recognition", "Web Scraping"] },
    { group: { en: "Frontend", ar: "الواجهات" }, items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Vite"] },
    { group: { en: "Backend & Infra", ar: "الخوادم والبنية" }, items: ["FastAPI", "Supabase", "PostgreSQL", "Docker", "WASM / FFmpeg"] },
  ],
  ticker: ["Python", "TypeScript", "React", "Next.js", "FastAPI", "PyTorch", "Gemini API", "Supabase", "PostgreSQL", "Docker", "Tailwind CSS"],
  footer: {
    text: { en: "Built with care — architecture first.", ar: "صُنع بعناية — المعمارية أولاً." },
    contactBlurb: {
      en: "Have a project, research idea, or role in mind? Send a message and I'll reply within 48 hours.",
      ar: "لديك مشروع أو فكرة بحثية أو فرصة عمل؟ أرسل رسالة وسأرد خلال 48 ساعة.",
    },
  },
  projects: defaultProjects,
};

const KEY = "mh-content-v1";
const listeners = new Set<() => void>();
let cache: SiteContent | null = null;

function read(): SiteContent {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...defaultContent, ...(JSON.parse(raw) as Partial<SiteContent>) } : defaultContent;
  } catch {
    cache = defaultContent;
  }
  return cache;
}

export function setContent(next: SiteContent) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((f) => f());
}
export function resetContent() {
  localStorage.removeItem(KEY);
  cache = defaultContent;
  listeners.forEach((f) => f());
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
