import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState, type MouseEvent, type ReactNode } from "react";
import { Github, Mail, Linkedin, MessageCircle, FileText, Menu, ArrowUpRight, ArrowUp, Cpu, Mic, Waves, Brain, Zap, Send } from "lucide-react";
import { toast } from "sonner";
import { defaultContent, useContent, type SiteContent } from "@/lib/content";
import { useLang, ui } from "@/lib/i18n";
import type { Project, ProjectStatus } from "@/data/projects";
import { portraitSvg } from "@/lib/placeholders";
import { coverOf, galleryOf } from "@/lib/projectMedia";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { FloatingDock } from "@/components/FloatingDock";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mohsen Haroun — AI & Full-Stack Engineer" },
      { name: "description", content: "AI pipelines, Arabic speech processing and full-stack web apps by Mohsen Haroun (محسن هارون)." },
      { property: "og:title", content: "Mohsen Haroun — AI & Full-Stack Engineer" },
      { property: "og:description", content: "Projects, architecture deep-dives and AI lab of Mohsen Haroun." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const statusColor: Record<ProjectStatus, string> = { active: "bg-accent", testing: "bg-warning", dev: "bg-primary", live: "bg-accent" };
const wrap = "mx-auto w-full max-w-6xl px-gutter";
const IdentityLanyard = lazy(() => import("@/components/lanyard/IdentityLanyard"));

function Index() {
  const c = useContent();
  const { lang, setLang, t } = useLang();
  const [filter, setFilter] = useState<"all" | "ai" | "fullstack">("all");
  const [open, setOpen] = useState<{ p: Project; i: number } | null>(null);
  const [menu, setMenu] = useState(false);

  const nav = [["about", ui.about], ["projects", ui.projects], ["lab", ui.lab], ["skills", ui.skills], ["contact", ui.contact]] as const;
  const visible = c.projects.map((p, i) => ({ p, i })).filter(({ p }) => p.visible);
  const shown = visible.filter(({ p }) => filter === "all" || (filter === "ai" ? p.category === "ai" : p.category !== "ai"));
  const avatar = c.media.avatar || portraitSvg(c.profile.initials);
  const onResume = (e: MouseEvent) => { if (!c.profile.resumeUrl) { e.preventDefault(); toast(t(ui.noResume)); } };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Floating capsule header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 pt-safe">
        <div className="mx-auto mt-3 w-full max-w-5xl px-gutter">
          <div className="glass pointer-events-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl py-1.5 ps-1.5 pe-2 sm:flex sm:justify-between">
            <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label="Home">
              <img src={avatar} alt="" className="h-9 w-9 shrink-0 rounded-full border border-primary/40 object-cover" />
              <span className="truncate text-small font-semibold">{t(c.profile.name)}</span>
            </a>
            <nav className="hidden items-center gap-1 text-small text-muted-foreground lg:flex">
              {nav.map(([id, l]) => <a key={id} href={`#${id}`} className="rounded-lg px-3 py-1.5 transition-colors hover:bg-foreground/5 hover:text-foreground">{t(l)}</a>)}
            </nav>
            <div className="flex shrink-0 items-center gap-1.5">
              <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="glass-control h-8 rounded-lg px-3 font-mono text-micro hover:border-primary" aria-label="Switch language">{lang === "en" ? "AR" : "EN"}</button>
              <a href={c.profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass-control grid h-8 w-8 place-items-center rounded-lg hover:border-primary"><Github className="h-4 w-4" /></a>
              <a href={c.profile.resumeUrl || "#"} onClick={onResume} target="_blank" rel="noreferrer" className="glass-control-primary hidden h-8 items-center gap-1.5 rounded-xl px-3.5 text-micro font-semibold sm:inline-flex">
                <FileText className="h-3.5 w-3.5" />{t(ui.resume)}
              </a>
              <Sheet open={menu} onOpenChange={setMenu}>
                <SheetTrigger className="glass-control grid h-8 w-8 place-items-center rounded-lg lg:hidden" aria-label="Menu"><Menu className="h-4 w-4" /></SheetTrigger>
                <SheetContent side={lang === "ar" ? "left" : "right"} className="bg-background pt-safe">
                  <SheetTitle className="flex items-center gap-3"><img src={avatar} alt="" className="h-10 w-10 rounded-full object-cover" /><span>{t(c.profile.name)}</span></SheetTitle>
                  <nav className="mt-6 flex flex-col gap-1">
                    {nav.map(([id, l]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)} className="rounded-lg px-3 py-2.5 text-body hover:bg-muted">{t(l)}</a>)}
                    <a href={c.profile.resumeUrl || "#"} onClick={(e) => { setMenu(false); onResume(e); }} className="mt-2 rounded-lg bg-primary px-3 py-2.5 text-center font-semibold text-primary-foreground">{t(ui.resume)}</a>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main id="top">
        <Hero c={c} />

        <About c={c} />

        <section id="projects" className={`${wrap} scroll-mt-24 py-section`}>
          <SectionTitle k="02" title={t(ui.projects)} />
          <div className="mt-fluid flex flex-wrap gap-2">
            {(["all", "ai", "fullstack"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-xl px-4 py-1.5 text-small transition ${filter === f ? "glass-control-primary" : "glass-control text-muted-foreground hover:border-primary hover:text-foreground"}`}>{t(ui[f])}</button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="mt-fluid rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">{t(ui.noProjects)}</p>
          ) : (
            <div className="mt-fluid grid auto-rows-fr gap-fluid sm:grid-cols-2 xl:grid-cols-3">
              {shown.map(({ p, i }) => <ProjectCard key={p.id} p={p} i={i} onOpen={() => setOpen({ p, i })} />)}
            </div>
          )}
        </section>

        <section id="lab" className="scroll-mt-24 border-y border-border/60 bg-card/30">
          <div className={`${wrap} py-section`}>
            <SectionTitle k="03" title={t(ui.lab)} />
            <p className="mt-2 max-w-2xl text-body text-muted-foreground">{t(ui.labSub)}</p>
            <Pipeline />
          </div>
        </section>

        <section id="skills" className={`${wrap} scroll-mt-24 py-section`}>
          <SectionTitle k="04" title={t(ui.skills)} />
          <div className="mt-fluid grid grid-cols-[repeat(2,minmax(0,1fr))] gap-fluid lg:grid-cols-3 xl:grid-cols-4">
            {c.skills.map((g, i) => (
              <div key={i} className="min-w-0 rounded-xl border border-border bg-card p-[var(--space-2)]">
                <h3 className="text-title break-words font-semibold text-primary">{t(g.group)}</h3>
                <div className="mt-3 flex flex-wrap gap-1.5" dir="ltr">
                  {g.items.map((s) => <span key={s} className="glass-control max-w-full break-words rounded-md px-2 py-0.5 font-mono text-micro">{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className={`${wrap} scroll-mt-24 py-section`}>
          <SectionTitle k="05" title={t(ui.contact)} />
          <div className="mt-fluid grid gap-fluid-lg md:grid-cols-2">
            <div>
              <p className="text-body text-muted-foreground">{t(c.footer.contactBlurb)}</p>
              <div className="mt-4 space-y-3">
                <a href={`mailto:${c.profile.email}`} className="flex items-center gap-3 hover:text-primary"><Mail className="h-4 w-4 text-primary" /><span dir="ltr">{c.profile.email}</span></a>
                <a href={c.profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-primary"><Github className="h-4 w-4 text-primary" /><span dir="ltr">{c.profile.github.replace("https://", "")}</span></a>
              </div>
            </div>
            <ContactForm email={c.profile.email} />
          </div>
        </section>
      </main>

      <footer data-site-footer className="border-t border-border/60 pb-safe">
        <div className={`${wrap} flex flex-col items-center justify-between gap-3 pt-6 text-small text-muted-foreground sm:flex-row`}>
          <span>© {new Date().getFullYear()} {t(c.profile.name)} · {t(c.footer.text)}</span>
          <div className="flex gap-4">
            <a href={`mailto:${c.profile.email}`} aria-label="Email"><Mail className="h-4 w-4" /></a>
            <a href={c.profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github className="h-4 w-4" /></a>
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="glass-control inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 text-small text-foreground transition hover:border-primary/60 hover:text-primary active:scale-95">
            <ArrowUp className="h-4 w-4" />{t(ui.backToTop)}
          </button>
        </div>
      </footer>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto border-border bg-card">
          {open && <DeepDive p={open.p} i={open.i} />}
        </DialogContent>
      </Dialog>
      <FloatingDock />
    </div>
  );
}

function Hero({ c }: { c: SiteContent }) {
  const { t } = useLang();
  const portrait = c.media.heroPortrait || defaultContent.media.heroPortrait;
  const socials = [
    { label: "GitHub", href: c.profile.github, icon: Github },
    { label: t(ui.linkedin), href: c.profile.linkedin, icon: Linkedin },
    { label: t(ui.whatsapp), href: c.profile.whatsapp, icon: MessageCircle },
    { label: t(ui.email), href: `mailto:${c.profile.email}`, icon: Mail },
  ];
  const loadingCard = (
    <div className="mx-auto grid h-[22rem] w-full place-items-center sm:h-[26rem]">
      <img src={portrait} alt="" className="h-40 w-32 rounded-2xl border border-primary/30 object-cover opacity-60" />
    </div>
  );
  return (
    <section data-hero className="relative overflow-hidden">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      {/* Full-width physics layer: the strap hangs from the header and the card is never clipped while dragged. */}
      <div data-lanyard-layer className="pointer-events-none absolute inset-0 z-20" />
      <div className={`${wrap} relative grid items-center gap-[var(--space-3)] pb-[var(--space-4)] pt-[calc(env(safe-area-inset-top)+5.5rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:pt-[calc(env(safe-area-inset-top)+7rem)]`}>
        <div className="relative order-1 w-full min-w-0 lg:order-2">
          <ClientOnly fallback={loadingCard}>
            <Suspense fallback={loadingCard}><IdentityLanyard /></Suspense>
          </ClientOnly>
        </div>
        <div className="order-2 flex w-full min-w-0 flex-col items-center text-center lg:order-1 lg:items-start lg:text-start">
          <span className="glass inline-flex max-w-full items-center gap-2 rounded-xl px-3 py-1 text-micro text-muted-foreground">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" /><span className="relative h-2 w-2 rounded-full bg-accent" /></span>
            {t(c.profile.status)}
          </span>
          <h1 className="font-display mt-[var(--space-2)] break-words text-hero font-bold">
            <span className="text-gradient">{t(c.profile.name)}</span>
          </h1>
          <p className="mt-[var(--space-1)] text-title font-semibold text-primary">{t(c.profile.title)}</p>
          <p className="text-body mt-[var(--space-2)] max-w-xl text-muted-foreground">{t(c.hero.headline)} {t(c.hero.sub)}</p>
          <div className="mt-[var(--space-3)] flex flex-wrap justify-center gap-3 lg:justify-start">
            <Button asChild variant="glassPrimary" className="h-auto min-h-11 rounded-xl px-5 py-3 text-small"><a href="#projects">{t(ui.viewProjects)}</a></Button>
            <Button asChild variant="glass" className="h-auto min-h-11 rounded-xl px-5 py-3 text-small"><a href="#contact">{t(ui.getInTouch)}</a></Button>
          </div>
          <div className="mt-[var(--space-3)] flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <span className="font-mono text-micro text-muted-foreground">{t(ui.findMe)}</span>
            <div className="flex gap-2" dir="ltr">
              {socials.map(({ label, href, icon: Icon }) => href && /^(https?:\/\/|mailto:)/i.test(href) ? (
                <Button key={label} asChild variant="glass" size="icon" className="h-11 w-11 rounded-xl"><a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}><Icon /></a></Button>
              ) : (
                <span key={label} title={`${label} · ${t(ui.linkUnavailable)}`}><Button variant="glass" size="icon" disabled aria-label={`${label} · ${t(ui.linkUnavailable)}`} className="h-11 w-11 rounded-xl"><Icon /></Button></span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="relative overflow-hidden border-y border-border/60 bg-card/40 py-3" dir="ltr">
        <div className="animate-marquee flex w-max gap-10 font-mono text-small text-muted-foreground">
          {[...c.ticker, ...c.ticker].map((x, i) => <span key={i} className="flex items-center gap-10">{x}<span className="text-primary">◆</span></span>)}
        </div>
      </div>
    </section>
  );
}

function About({ c }: { c: SiteContent }) {
  const { t } = useLang();
  return (
    <section id="about" className="scroll-mt-24 border-b border-border/60 bg-card/30">
      <div className={`${wrap} grid gap-fluid-lg py-section lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center`}>
        <div className="min-w-0">
          <SectionTitle k="01" title={t(ui.about)} />
          <p className="text-body mt-[var(--space-2)] max-w-2xl text-muted-foreground">{t(c.profile.bio)}</p>
        </div>
        <div className="grid grid-cols-2 gap-fluid">
          {c.stats.map((s, i) => <div key={i} className="min-w-0 rounded-xl border border-border bg-card p-[var(--space-2)]"><div className="font-display text-section font-bold text-primary" dir="ltr">{s.value}</div><p className="mt-1 break-words text-micro text-muted-foreground">{t(s.label)}</p></div>)}
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ k, title }: { k: string; title: string }) {
  return (
    <div>
      <span className="font-mono text-micro text-primary">// {k}</span>
      <h2 className="font-display text-section mt-[var(--space-1)] font-bold">{title}</h2>
    </div>
  );
}

function StatusTag({ s }: { s: ProjectStatus }) {
  const { t } = useLang();
  return (
    <span className="glass inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-micro">
      <span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${statusColor[s]}`} /><span className={`relative h-2 w-2 rounded-full ${statusColor[s]}`} /></span>
      {t(ui[`status_${s}`])}
    </span>
  );
}

function Tech({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-1.5" dir="ltr">{items.map((x) => <span key={x} className="glass-control max-w-full break-words rounded-md px-2 py-0.5 font-mono text-micro">{x}</span>)}</div>;
}

function ProjectCard({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const { t } = useLang();
  const [pos, setPos] = useState({ x: -999, y: -999 });
  return (
    <article
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }); }}
      onMouseLeave={() => setPos({ x: -999, y: -999 })}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary/50 hover:shadow-glow ${p.placement === "featured" ? "sm:col-span-2" : ""}`}
    >
      <div className="pointer-events-none absolute inset-0 z-10 opacity-0 transition group-hover:opacity-100" style={{ background: `radial-gradient(300px circle at ${pos.x}px ${pos.y}px, color-mix(in oklab, var(--primary) 12%, transparent), transparent 70%)` }} />
      <button onClick={onOpen} className="relative block aspect-[16/9] overflow-hidden border-b border-border" aria-label={t(ui.deepDive)}>
        <img src={coverOf(p, i)} alt={t(p.name)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        <span className="absolute start-3 top-3"><StatusTag s={p.status} /></span>
      </button>
      <div className="relative flex min-w-0 flex-1 flex-col p-[var(--space-2)]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-micro break-words text-muted-foreground">{t(ui[p.category])}</span>
          <a href={p.repo} target="_blank" rel="noreferrer" aria-label="GitHub repo" className="relative z-20 shrink-0 text-muted-foreground hover:text-primary"><Github className="h-4 w-4" /></a>
        </div>
        <h3 className="mt-1 text-title break-words font-bold">{t(p.name)}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-small break-words text-muted-foreground">{t(p.summary)}</p>
        <div className="mt-3"><Tech items={p.tech.slice(0, 4)} /></div>
        <button onClick={onOpen} className="glass-control-primary relative z-20 mt-4 inline-flex items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-small font-medium hover:border-primary">
          {t(ui.deepDive)}<ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
        </button>
      </div>
    </article>
  );
}

function DeepDive({ p, i }: { p: Project; i: number }) {
  const { t } = useLang();
  const shots = galleryOf(p, i);
  const [cur, setCur] = useState(0);
  const shot = shots[cur] ?? shots[0];
  return (
    <>
      <DialogHeader className="text-start">
        <div><StatusTag s={p.status} /></div>
        <DialogTitle className="font-display text-title break-words">{t(p.name)}</DialogTitle>
        <DialogDescription className="text-small break-words">{t(p.summary)}</DialogDescription>
      </DialogHeader>
      {shot && (
        <Block title={t(ui.gallery)} tone="text-primary">
          <div className="overflow-hidden rounded-xl border border-border bg-background">
            <img src={shot.src} alt={t(shot.caption)} className="aspect-[16/10] w-full object-cover" />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {shots.map((s, k) => (
              <button key={k} onClick={() => setCur(k)} className={`overflow-hidden rounded-lg border text-start ${k === cur ? "border-primary" : "border-border opacity-70 hover:opacity-100"}`}>
                <img src={s.src} alt="" className="aspect-[16/10] w-full object-cover" />
                <span className="block truncate px-2 py-1 text-micro">{t(s.caption)}</span>
              </button>
            ))}
          </div>
        </Block>
      )}
      <Tech items={p.tech} />
      <div className="grid gap-fluid md:grid-cols-2">
        <Block title={t(ui.archOverview)} tone="text-primary">
          <ol className="space-y-2">
            {p.architecture.map((s, k) => (
              <li key={k} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-primary/40 font-mono text-micro text-primary">{k + 1}</span><span className="text-small">{t(s)}</span></li>
            ))}
          </ol>
        </Block>
        <Block title={t(ui.challenges)} tone="text-accent">
          <ul className="space-y-2">{p.challenges.map((s, k) => <li key={k} className="rounded-lg border border-border bg-background/50 p-3 text-small">{t(s)}</li>)}</ul>
        </Block>
      </div>
      <Block title={t(ui.milestones)} tone="text-warning">
        <ul className="list-inside list-disc space-y-1 text-small text-muted-foreground">{p.milestones.map((s, k) => <li key={k}>{t(s)}</li>)}</ul>
      </Block>
      <a href={p.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-small text-primary"><Github className="h-4 w-4" />GitHub</a>
    </>
  );
}
function Block({ title, tone, children }: { title: string; tone: string; children: ReactNode }) {
  return <div><h4 className={`mb-2 text-micro font-semibold ${tone}`}>{title}</h4>{children}</div>;
}

const stages = [
  { icon: Mic, en: "User Voice / Data", ar: "صوت / بيانات المستخدم", d: { en: "Mic, text, scraped pages", ar: "ميكروفون، نص، صفحات" } },
  { icon: Waves, en: "Preprocessing / WASM", ar: "معالجة أولية / WASM", d: { en: "FFmpeg.wasm, cleaning, chunking", ar: "تنظيف وتقطيع محلي" } },
  { icon: Brain, en: "LLM / API", ar: "النموذج اللغوي / API", d: { en: "Gemini, multimodal, scoring", ar: "Gemini، متعدد الوسائط، تقييم" } },
  { icon: Zap, en: "Realtime Output", ar: "مخرج لحظي", d: { en: "Streamed UI, feedback", ar: "واجهة متدفقة وتغذية راجعة" } },
];

function Pipeline() {
  const { lang } = useLang();
  const [active, setActive] = useState(0);
  return (
    <div className="mt-fluid">
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-fluid lg:grid-cols-4">
        {stages.map((s, i) => (
          <button key={i} onClick={() => setActive(i)} className={`relative min-w-0 rounded-xl border p-[var(--space-2)] text-start transition ${active === i ? "border-primary bg-primary/10 shadow-glow" : "border-border bg-card hover:border-primary/40"}`}>
            <div className="flex items-center justify-between"><s.icon className="h-5 w-5 text-primary sm:h-6 sm:w-6" /><span className="font-mono text-micro text-muted-foreground">0{i + 1}</span></div>
            <h4 className="mt-3 text-title break-words font-semibold">{s[lang]}</h4>
            <p className="mt-1 text-micro break-words text-muted-foreground">{s.d[lang]}</p>
          </button>
        ))}
      </div>
      <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-muted" dir="ltr">
        <div className="bg-gradient-accent h-full transition-all duration-500" style={{ width: `${((active + 1) / stages.length) * 100}%` }} />
        <span className="animate-flow absolute top-0 h-1 w-10 rounded-full bg-foreground/70" />
      </div>
      <div className="mt-3 flex items-start gap-2 font-mono text-micro text-muted-foreground" dir="ltr"><Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" /><span className="min-w-0 break-words">{stages.slice(0, active + 1).map((s) => s.en).join(" → ")}</span></div>
    </div>
  );
}

function ContactForm({ email }: { email: string }) {
  const { t } = useLang();
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.name.trim()) n["name"] = t(ui.errName);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) n["email"] = t(ui.errEmail);
    if (f.message.trim().length < 10) n["message"] = t(ui.errMsg);
    setErr(n);
    if (Object.keys(n).length) return;
    const body = encodeURIComponent(`${f.message}\n\n— ${f.name} (${f.email})`);
    window.location.href = `mailto:${email}?subject=${encodeURIComponent("Portfolio contact — " + f.name)}&body=${body}`;
    toast.success(t(ui.sent));
    setF({ name: "", email: "", message: "" });
  };
  const field = "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-small outline-none focus:border-primary";
  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-border bg-card/50 p-[var(--space-2)] sm:p-[var(--space-3)]">
      <div className="grid gap-4 sm:grid-cols-2">
        {(["name", "email"] as const).map((k) => (
          <label key={k} className="block text-small">
            {t(ui[k])}
            <input type={k === "email" ? "email" : "text"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${field} mt-1.5`} />
            {err[k] && <span className="mt-1 block text-micro text-destructive">{err[k]}</span>}
          </label>
        ))}
      </div>
      <label className="block text-small">
        {t(ui.message)}
        <textarea rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className={`${field} mt-1.5`} />
        {err["message"] && <span className="mt-1 block text-micro text-destructive">{err["message"]}</span>}
      </label>
      <button className="glass-control-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-small font-semibold"><Send className="h-4 w-4 rtl:-scale-x-100" />{t(ui.send)}</button>
    </form>
  );
}
