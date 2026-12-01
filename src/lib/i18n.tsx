import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { L } from "@/data/projects";

export type Lang = "en" | "ar";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (x: L) => string }>({
  lang: "en", setLang: () => {}, t: (x) => x.en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<Lang>("en");
  useEffect(() => {
    const s = localStorage.getItem("mh-lang");
    if (s === "ar" || s === "en") setLangS(s);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: Lang) => { setLangS(l); localStorage.setItem("mh-lang", l); };
  return <Ctx.Provider value={{ lang, setLang, t: (x) => x[lang] || x.en }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);

export const ui = {
  projects: { en: "Projects", ar: "المشاريع" },
  lab: { en: "AI Lab & Architecture", ar: "مختبر الذكاء والمعمارية" },
  skills: { en: "Skills", ar: "المهارات" },
  about: { en: "About", ar: "نبذة" },
  contact: { en: "Contact", ar: "تواصل" },
  resume: { en: "Resume", ar: "السيرة الذاتية" },
  viewProjects: { en: "Explore projects", ar: "استعرض المشاريع" },
  getInTouch: { en: "Get in touch", ar: "تواصل معي" },
  all: { en: "All", ar: "الكل" },
  ai: { en: "AI Engineering", ar: "هندسة الذكاء الاصطناعي" },
  fullstack: { en: "Full-Stack & E-Commerce", ar: "ويب متكامل وتجارة إلكترونية" },
  web: { en: "Web & Systems", ar: "الويب والأنظمة" },
  deepDive: { en: "Architecture & Technical Deep-Dive", ar: "المعمارية والتفاصيل التقنية" },
  archOverview: { en: "Architecture overview", ar: "نظرة على المعمارية" },
  challenges: { en: "Engineering challenges & solutions", ar: "التحديات الهندسية والحلول" },
  milestones: { en: "Next milestones", ar: "المراحل القادمة" },
  noProjects: { en: "No projects in this category yet.", ar: "لا توجد مشاريع في هذا التصنيف بعد." },
  status_active: { en: "Under Active Development", ar: "قيد التطوير النشط" },
  status_testing: { en: "MVP / In Testing", ar: "نسخة أولية / قيد الاختبار" },
  status_dev: { en: "Under Development", ar: "قيد التطوير" },
  status_live: { en: "Live Showcase", ar: "معرض حي" },
  labSub: { en: "How my AI systems move data — from raw input to real-time output.", ar: "كيف تنتقل البيانات في أنظمتي — من المدخل الخام إلى المخرج اللحظي." },
  name: { en: "Name", ar: "الاسم" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  message: { en: "Message", ar: "الرسالة" },
  send: { en: "Send message", ar: "إرسال الرسالة" },
  sent: { en: "Your email app opened with the message ready to send.", ar: "تم فتح تطبيق البريد والرسالة جاهزة للإرسال." },
  errName: { en: "Please enter your name.", ar: "يرجى إدخال اسمك." },
  errEmail: { en: "Please enter a valid email.", ar: "يرجى إدخال بريد صحيح." },
  errMsg: { en: "Message should be at least 10 characters.", ar: "يجب ألا تقل الرسالة عن 10 أحرف." },
  gallery: { en: "Architecture & UI gallery", ar: "معرض الواجهة والمعمارية" },
  shot_ui: { en: "App interface", ar: "واجهة التطبيق" },
  shot_arch: { en: "Architecture diagram", ar: "مخطط المعمارية" },
  shot_output: { en: "System output", ar: "مخرج النظام" },
  impact: { en: "Impact at a glance", ar: "الأثر باختصار" },
  portraitAlt: { en: "Portrait of", ar: "صورة" },
  noResume: { en: "Resume isn't uploaded yet — email me for a copy.", ar: "السيرة الذاتية غير متاحة حالياً — راسلني للحصول على نسخة." },
};
