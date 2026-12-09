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
  findMe: { en: "FIND ME", ar: "تجدني على" },
  linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  whatsapp: { en: "WhatsApp", ar: "واتساب" },
  linkUnavailable: { en: "Link not added yet", ar: "لم يُضف الرابط بعد" },
  all: { en: "All", ar: "الكل" },
  ai: { en: "AI Engineering", ar: "هندسة الذكاء الاصطناعي" },
  fullstack: { en: "Full-Stack & E-Commerce", ar: "ويب متكامل وتجارة إلكترونية" },
  web: { en: "Web & Systems", ar: "الويب والأنظمة" },
  deepDive: { en: "Case study", ar: "دراسة الحالة" },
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
  copilot: { en: "Mohsen's AI Copilot", ar: "مستشار محسن الذكي" },
  copilotOpen: { en: "Open AI copilot", ar: "افتح المستشار الذكي" },
  copilotOnline: { en: "Grounded in the live portfolio", ar: "يجيب من محتوى البورتفوليو الحالي" },
  copilotDescription: { en: "Ask about Mohsen's projects, architecture, skills and availability.", ar: "اسأل عن مشاريع محسن ومعماريتها ومهاراته وإمكانية التعاون معه." },
  copilotWelcome: { en: "Hello! I can walk you through Mohsen's engineering work, project architecture and skills. What would you like to explore?", ar: "أهلاً! يمكنني شرح أعمال محسن الهندسية ومعمارية مشاريعه ومهاراته. ما الذي تود استكشافه؟" },
  copilotSuggested: { en: "Suggested questions", ar: "أسئلة مقترحة" },
  qHarfi: { en: "How does Harfi's speech-processing pipeline work?", ar: "كيف يعمل خط معالجة الصوت في Harfi؟" },
  qWasm: { en: "Why does Zool Kaarb use WASM and local media processing?", ar: "لماذا يستخدم Zool Kaarb معالجة WASM والوسائط محلياً؟" },
  qSkills: { en: "Which technologies does Mohsen specialize in?", ar: "ما التقنيات التي يتقنها محسن؟" },
  qHire: { en: "Is Mohsen available for hiring or collaboration?", ar: "هل محسن متاح للتوظيف أو التعاون؟" },
  copilotPlaceholder: { en: "Ask about a project or skill…", ar: "اسأل عن مشروع أو مهارة…" },
  copilotSend: { en: "Send question", ar: "إرسال السؤال" },
  copilotThinking: { en: "Reviewing the portfolio…", ar: "أراجع محتوى البورتفوليو…" },
  copilotClear: { en: "Clear conversation", ar: "مسح المحادثة" },
  copilotClose: { en: "Close copilot", ar: "إغلاق المستشار" },
  copilotError: { en: "I couldn't get a response just now. Your question is still in the input — please try again shortly.", ar: "تعذر الحصول على رد الآن. سؤالك ما زال في حقل الإدخال — حاول مرة أخرى بعد قليل." },
  copilotDisclaimer: { en: "Answers use the portfolio content and may need verification.", ar: "تعتمد الإجابات على محتوى البورتفوليو وقد تحتاج إلى التحقق." },
  problem: { en: "The problem", ar: "المشكلة" },
  solution: { en: "The approach", ar: "الحل" },
  currentState: { en: "Current state", ar: "الحالة الحالية" },
  techStack: { en: "Tech stack", ar: "التقنيات" },
  backToProjects: { en: "All projects", ar: "كل المشاريع" },
  viewRepo: { en: "View on GitHub", ar: "عرض على GitHub" },
  projectNotFound: { en: "This project isn't available.", ar: "هذا المشروع غير متاح." },
  backToTop: { en: "Back to top", ar: "العودة للأعلى" },
  scrollTop: { en: "Scroll to top", ar: "العودة إلى الأعلى" },
  floatingTools: { en: "Floating tools", ar: "الأدوات العائمة" },
  lanyardHint: { en: "Drag to swing and rotate · tap the card to flip", ar: "اسحب للتأرجح والتدوير · انقر البطاقة لقلبها" },
  lanyardStaticHint: { en: "Lightweight static mode · use the button to flip", ar: "وضع ثابت وخفيف · استخدم الزر لقلب البطاقة" },
  lanyardShowBack: { en: "Show QR & contact", ar: "عرض QR والتواصل" },
  lanyardShowFront: { en: "Show identity", ar: "عرض الهوية" },
  lanyardQrAlt: { en: "QR code linking to Mohsen's GitHub", ar: "رمز QR يؤدي إلى GitHub محسن" },
  lanyardLoading: { en: "Loading interactive identity card", ar: "جارٍ تحميل بطاقة الهوية التفاعلية" },
};
