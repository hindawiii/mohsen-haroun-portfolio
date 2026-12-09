export type L = { en: string; ar: string };
export type ProjectCategory = "ai" | "fullstack" | "web";
export type ProjectStatus = "active" | "testing" | "dev" | "live";
export type Project = {
  id: string;
  name: L;
  category: ProjectCategory;
  tech: string[];
  summary: L;
  status: ProjectStatus;
  repo: string;
  visible: boolean;
  architecture: L[];
  challenges: L[];
  milestones: L[];
  /** Case study: the problem the project tackles, the approach, and an honest current state. */
  problem?: L;
  solution?: L;
  currentState?: L;
  /** Cover image (data URL or https URL). Empty = generated placeholder. */
  cover?: string;
  /** Deep-dive gallery. Empty = generated UI / architecture / output placeholders. */
  gallery?: { src: string; caption: L }[];
  /** "featured" cards span two columns on large screens. */
  placement?: "grid" | "featured";
};

const l = (en: string, ar: string): L => ({ en, ar });

const baseProjects: Project[] = [
  {
    id: "al-foras",
    name: l("Al-Foras (Opportunity AI)", "الفرص (Opportunity AI)"),
    category: "ai",
    tech: ["Gemini API", "Python", "Web Scraping", "PostgreSQL/Supabase", "TypeScript/React"],
    summary: l(
      "Automated pipeline discovering scholarships, jobs, and grants across fragmented sources. Gemini AI handles semantic parsing, relevance scoring, and matching.",
      "خط معالجة آلي يكتشف المنح والوظائف والتمويلات من مصادر متفرقة. يتولى Gemini التحليل الدلالي وتقييم الصلة والمطابقة.",
    ),
    status: "active",
    repo: "https://github.com/hindawiii/Al-Foras-l-Opportunity",
    visible: true,
    architecture: [
      l("Scheduled scrapers ingest raw listings from heterogeneous sources", "زواحف مجدولة تجمع الإعلانات الخام من مصادر غير متجانسة"),
      l("Normalization layer cleans HTML and deduplicates entries", "طبقة توحيد تنظف HTML وتزيل التكرار"),
      l("Gemini extracts structured fields and scores relevance", "يستخرج Gemini الحقول المنظمة ويقيّم الصلة"),
      l("PostgreSQL stores opportunities; React UI serves matches", "تُخزن الفرص في PostgreSQL وتعرض الواجهة المطابقات"),
    ],
    challenges: [
      l("Inconsistent source formats — solved with schema-guided LLM extraction", "تنسيقات مصادر غير متسقة — حُلّت باستخراج موجّه بمخطط"),
      l("Token cost at scale — batching and caching parsed results", "تكلفة الرموز على نطاق واسع — تجميع الطلبات وتخزين النتائج"),
    ],
    milestones: [
      l("Personalized matching profiles", "ملفات مطابقة مخصصة"),
      l("Deadline alerts via email", "تنبيهات المواعيد النهائية عبر البريد"),
    ],
  },
  {
    id: "harfi",
    name: l("Harfi (Learn & Play)", "حرفي (تعلّم والعب)"),
    category: "ai",
    tech: ["Python", "Arabic Phonetics", "Audio Analysis", "Speech Recognition", "React/Vite"],
    summary: l(
      "Educational speech assistant tailored for Arabic phonology, diacritics, and pronunciation accuracy. Interactive feedback loops guide learners sound by sound.",
      "مساعد نطق تعليمي مصمم للصوتيات العربية والتشكيل ودقة النطق. حلقات تغذية راجعة تفاعلية توجه المتعلم صوتاً بصوت.",
    ),
    status: "active",
    repo: "https://github.com/hindawiii/Harfi-Learn-Play",
    visible: true,
    architecture: [
      l("Browser captures learner audio", "يلتقط المتصفح صوت المتعلم"),
      l("Preprocessing: noise reduction and segmentation", "معالجة أولية: إزالة الضوضاء والتقطيع"),
      l("Speech recognition aligned with diacritized targets", "تعرّف على الكلام مطابق للنص المشكّل"),
      l("Phoneme-level scoring returns visual feedback", "تقييم على مستوى الصوتيات يعيد تغذية مرئية"),
    ],
    challenges: [
      l("Most ASR models ignore diacritics — custom phoneme alignment", "معظم نماذج التعرّف تتجاهل التشكيل — محاذاة صوتية مخصصة"),
      l("Children's voices differ in pitch — adaptive normalization", "أصوات الأطفال مختلفة النبرة — توحيد تكيّفي"),
    ],
    milestones: [l("Gamified progress levels", "مستويات تقدم بأسلوب الألعاب"), l("Offline mode", "وضع بدون اتصال")],
  },
  {
    id: "zool-kaarb",
    name: l("Zool Kaarb (Rasma AI)", "زول كارب (رسمة AI)"),
    category: "ai",
    tech: ["WASM", "FFmpeg", "Supabase Edge Functions", "Local Media Processing", "Multimodal LLM"],
    summary: l(
      "Sudanese dialect-aware conversational and multimodal assistant. Supports real-time voice pipelines with client-side WASM media processing.",
      "مساعد محادثة متعدد الوسائط يفهم اللهجة السودانية. يدعم خطوط صوت لحظية مع معالجة وسائط محلية عبر WASM.",
    ),
    status: "active",
    repo: "https://github.com/hindawiii/zoolkaarb-sudanese-ai-assistant",
    visible: true,
    architecture: [
      l("Voice/media captured in the browser", "التقاط الصوت والوسائط في المتصفح"),
      l("FFmpeg.wasm transcodes and compresses locally", "يحوّل FFmpeg.wasm ويضغط محلياً"),
      l("Edge functions route to a multimodal LLM with dialect prompts", "دوال طرفية توجه لنموذج متعدد الوسائط بموجّهات اللهجة"),
      l("Streaming responses rendered in real time", "عرض الردود المتدفقة لحظياً"),
    ],
    challenges: [
      l("Scarce Sudanese dialect data — curated few-shot prompting", "ندرة بيانات اللهجة السودانية — موجّهات أمثلة منتقاة"),
      l("WASM memory limits on mobile — chunked processing", "حدود ذاكرة WASM على الجوال — معالجة مجزأة"),
    ],
    milestones: [l("Voice-to-voice mode", "وضع صوت إلى صوت"), l("Image generation with local context", "توليد صور بسياق محلي")],
  },
  {
    id: "nadi",
    name: l("Nadi Market", "سوق نادي"),
    category: "fullstack",
    tech: ["React", "TypeScript", "State Management", "Testing (20+ tests)", "Tailwind CSS"],
    summary: l(
      "E-commerce platform built with robust test coverage and a scalable state architecture. Features catalog filtering and resilient checkout flows.",
      "منصة تجارة إلكترونية بتغطية اختبارات قوية ومعمارية حالة قابلة للتوسع. تتضمن تصفية الكتالوج ومسارات دفع متينة.",
    ),
    status: "testing",
    repo: "https://github.com/hindawiii/Nadi",
    visible: true,
    architecture: [
      l("Typed domain models for products, cart, and orders", "نماذج مُنمّطة للمنتجات والسلة والطلبات"),
      l("Central store with derived selectors", "مخزن مركزي مع محددات مشتقة"),
      l("Test suite covering cart math and checkout", "حزمة اختبارات تغطي حسابات السلة والدفع"),
    ],
    challenges: [
      l("Keeping cart state consistent across tabs — storage sync", "اتساق السلة بين التبويبات — مزامنة التخزين"),
    ],
    milestones: [l("Payment gateway integration", "ربط بوابة الدفع"), l("Seller dashboard", "لوحة البائع")],
  },
  {
    id: "so-beauty",
    name: l("So-Beauty", "سو-بيوتي"),
    category: "fullstack",
    tech: ["React", "Vite", "Tailwind CSS", "Responsive UI"],
    summary: l(
      "High-performance modern beauty storefront with responsive design. Includes a dynamic cart drawer and optimized media delivery.",
      "متجر تجميل عصري عالي الأداء بتصميم متجاوب. يتضمن سلة منزلقة ديناميكية وتسليم وسائط محسّن.",
    ),
    status: "dev",
    repo: "https://github.com/hindawiii/So-Beauty",
    visible: true,
    architecture: [
      l("Component-driven storefront", "واجهة متجر قائمة على المكونات"),
      l("Lazy-loaded responsive images", "صور متجاوبة بتحميل كسول"),
    ],
    challenges: [l("Image weight on mobile — modern formats and srcset", "حجم الصور على الجوال — صيغ حديثة وsrcset")],
    milestones: [l("Product reviews", "تقييمات المنتجات")],
  },
  {
    id: "portfolio-pro",
    name: l("Portfolio Pro", "بورتفوليو برو"),
    category: "web",
    tech: ["React", "Modern CSS", "Micro-interactions"],
    summary: l(
      "Clean engineering showcase highlighting interactive components. Built around performance-oriented layouts.",
      "معرض هندسي نظيف يبرز المكونات التفاعلية. مبني على تخطيطات موجهة للأداء.",
    ),
    status: "live",
    repo: "https://github.com/hindawiii/Portfolio-pro",
    visible: true,
    architecture: [l("Static-first rendering with interactive islands", "عرض ثابت أولاً مع جزر تفاعلية")],
    challenges: [l("Smooth animation without layout jank", "حركة سلسة دون اهتزاز التخطيط")],
    milestones: [l("Blog section", "قسم المدونة")],
  },
];

const unfinished = l(
  "Still in progress: core screens exist, but data connections are incomplete and some flows don't load or save real data yet.",
  "ما زال قيد العمل: الشاشات الأساسية موجودة، لكن ربط البيانات غير مكتمل وبعض المسارات لا تحمّل أو تحفظ بيانات حقيقية بعد.",
);
const caseStudy: Record<string, Pick<Project, "problem" | "solution" | "currentState">> = {
  "al-foras": {
    problem: l("Scholarships, jobs and grants are scattered across many sites with different formats, so good opportunities are easy to miss.", "المنح والوظائف والتمويلات متفرقة في مواقع كثيرة بتنسيقات مختلفة، فيسهل تفويت الفرص المناسبة."),
    solution: l("Collect listings automatically, use Gemini to extract structured details and score relevance, then show matches in one interface.", "جمع الإعلانات آلياً، واستخدام Gemini لاستخراج التفاصيل المنظمة وتقييم الصلة، ثم عرض المطابقات في واجهة واحدة."),
    currentState: unfinished,
  },
  harfi: {
    problem: l("Most speech tools ignore Arabic diacritics, so learners get little useful feedback on exact pronunciation.", "معظم أدوات الكلام تتجاهل التشكيل العربي، فلا يحصل المتعلم على ملاحظات مفيدة عن دقة النطق."),
    solution: l("Capture the learner's voice, compare it against diacritized targets and return sound-by-sound visual feedback.", "التقاط صوت المتعلم ومقارنته بالنص المشكّل وإعادة ملاحظات مرئية صوتاً بصوت."),
    currentState: unfinished,
  },
  "zool-kaarb": {
    problem: l("General assistants rarely understand the Sudanese dialect, and sending heavy media to servers is slow on mobile networks.", "المساعدات العامة نادراً ما تفهم اللهجة السودانية، وإرسال الوسائط الثقيلة للخوادم بطيء على شبكات الجوال."),
    solution: l("Process media in the browser with WASM/FFmpeg and route requests to a multimodal model guided by dialect prompts.", "معالجة الوسائط في المتصفح عبر WASM/FFmpeg وتوجيه الطلبات لنموذج متعدد الوسائط بموجّهات اللهجة."),
    currentState: unfinished,
  },
  nadi: {
    problem: l("Store carts and checkout logic break easily as features grow without a clear state structure and tests.", "منطق السلة والدفع في المتاجر ينكسر بسهولة مع نمو الميزات دون بنية حالة واضحة واختبارات."),
    solution: l("Typed domain models, a central store with derived selectors and automated tests around cart and checkout.", "نماذج مُنمّطة ومخزن مركزي بمحددات مشتقة واختبارات آلية حول السلة والدفع."),
    currentState: l("MVP in testing: payment and seller features aren't connected yet, and some data flows are still unresolved.", "نسخة أولية قيد الاختبار: الدفع وميزات البائع غير مربوطة بعد، وبعض مسارات البيانات لم تُحل."),
  },
  "so-beauty": {
    problem: l("Beauty storefronts are image-heavy and often slow and awkward on phones.", "متاجر التجميل مليئة بالصور وغالباً بطيئة وغير مريحة على الهواتف."),
    solution: l("A component-based responsive storefront with a cart drawer and lazy-loaded, optimized images.", "واجهة متجر متجاوبة مبنية على المكونات مع سلة منزلقة وصور محسّنة بتحميل كسول."),
    currentState: unfinished,
  },
  "portfolio-pro": {
    problem: l("Showing engineering work clearly without heavy, slow pages.", "عرض الأعمال الهندسية بوضوح دون صفحات ثقيلة وبطيئة."),
    solution: l("Static-first layouts with small interactive parts and smooth, jank-free motion.", "تخطيطات ثابتة أولاً مع أجزاء تفاعلية صغيرة وحركة سلسة دون اهتزاز."),
    currentState: l("Live showcase; content and sections are still being refined.", "معرض حي؛ المحتوى والأقسام ما زالت قيد التحسين."),
  },
};

export const defaultProjects: Project[] = baseProjects.map((p) => ({ ...p, ...caseStudy[p.id] }));
