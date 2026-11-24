import { createFileRoute } from "@tanstack/react-router";
import { useState, type MouseEvent } from "react";
import { Github, Mail, FileText, Menu, ArrowUpRight, Cpu, Mic, Waves, Brain, Zap, Send } from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/lib/content";
import { useLang, ui } from "@/lib/i18n";
import type { Project, ProjectStatus } from "@/data/projects";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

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

const statusColor: Record<ProjectStatus, string> = {
  active: "bg-accent", testing: "bg-warning", dev: "bg-primary", live: "bg-accent",
};

function Index() {
  const c = useContent();
  const { lang, setLang, t } = useLang();
  const [filter, setFilter] = useState<"all" | "ai" | "fullstack">("all");
  const [open, setOpen] = useState<Project | null>(null);
  const [menu, setMenu] = useState(false);

  const nav = [
    ["projects", ui.projects], ["lab", ui.lab], ["skills", ui.skills], ["about", ui.about], ["contact", ui.contact],
  ] as const;
  const visible = c.projects.filter((p) => p.visible);
  const shown = visible.filter((p) => filter === "all" || (filter === "ai" ? p.category === "ai" : p.category !== "ai"));

  const onResume = (e: MouseEvent) => {
    if (!c.profile.resumeUrl) { e.preventDefault(); toast(t(ui.noResume)); }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#top" className="grid h-9 w-9 place-items-center rounded-lg border border-primary/40 font-mono text-sm font-bold text-primary shadow-glow" dir="ltr">MH</a>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            {nav.map(([id, l]) => <a key={id} href={`#${id}`} className="transition-colors hover:text-foreground">{t(l)}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="rounded-md border border-border px-2.5 py-1.5 font-mono text-xs hover:border-primary" aria-label="Switch language">
              {lang === "en" ? "AR" : "EN"}
            </button>
            <a href={c.profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="rounded-md border border-border p-1.5 hover:border-primary"><Github className="h-4 w-4" /></a>
            <a href={c.profile.resumeUrl || "#"} onClick={onResume} target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground sm:inline-flex">
              <FileText className="h-3.5 w-3.5" />{t(ui.resume)}
            </a>
            <Sheet open={menu} onOpenChange={setMenu}>
              <SheetTrigger className="rounded-md border border-border p-1.5 lg:hidden" aria-label="Menu"><Menu className="h-4 w-4" /></SheetTrigger>
              <SheetContent side={lang === "ar" ? "left" : "right"} className="bg-background">
                <SheetTitle className="font-mono text-primary">MH</SheetTitle>
                <nav className="mt-6 flex flex-col gap-4">
                  {nav.map(([id, l]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)} className="text-lg">{t(l)}</a>)}
                  <a href={c.profile.resumeUrl || "#"} onClick={(e) => { setMenu(false); onResume(e); }} className="text-lg text-primary">{t(ui.resume)}</a>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden">
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-24 md:pt-32">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" /><span className="relative h-2 w-2 rounded-full bg-accent" /></span>
              {t(c.profile.status)} · {t(c.hero.badge)}
            </span>
            <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              <span className="text-gradient">{t(c.profile.name)}</span><br />{t(c.hero.headline)}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{t(c.hero.sub)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#projects" className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow">{t(ui.viewProjects)}</a>
              <a href="#contact" className="rounded-lg border border-border px-5 py-3 text-sm font-semibold hover:border-primary">{t(ui.getInTouch)}</a>
            </div>
          </div>
          <div className="relative overflow-hidden border-y border-border/60 bg-card/40 py-4" dir="ltr">
            <div className="animate-marquee flex w-max gap-10 font-mono text-sm text-muted-foreground">
              {[...c.ticker, ...c.ticker].map((x, i) => <span key={i} className="flex items-center gap-10">{x}<span className="text-primary">◆</span></span>)}
            </div>
          </div>
        </section>

        <section id="projects" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <SectionTitle k="01" title={t(ui.projects)} />
          <div className="mt-8 flex flex-wrap gap-2">
            {(["all", "ai", "fullstack"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-full border px-4 py-1.5 text-sm transition ${filter === f ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>{t(ui[f])}</button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="mt-10 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">{t(ui.noProjects)}</p>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => <ProjectCard key={p.id} p={p} onOpen={() => setOpen(p)} />)}
            </div>
          )}
        </section>

        <section id="lab" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <SectionTitle k="02" title={t(ui.lab)} />
            <p className="mt-4 max-w-2xl text-muted-foreground">{t(ui.labSub)}</p>
            <Pipeline />
          </div>
        </section>

        <section id="skills" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <SectionTitle k="03" title={t(ui.skills)} />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {c.skills.map((g, i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-semibold text-primary">{t(g.group)}</h3>
                <div className="mt-4 flex flex-wrap gap-2" dir="ltr">
                  {g.items.map((s) => <span key={s} className="rounded-md border border-border bg-muted px-2.5 py-1 font-mono text-xs">{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-[1fr_2fr]">
            <SectionTitle k="04" title={t(ui.about)} />
            <div>
              <h3 className="text-2xl font-bold">{t(c.profile.name)} <span className="text-muted-foreground">— {t(c.profile.title)}</span></h3>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t(c.profile.bio)}</p>
            </div>
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <SectionTitle k="05" title={t(ui.contact)} />
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <div>
              <p className="text-lg text-muted-foreground">{t(c.footer.contactBlurb)}</p>
              <div className="mt-6 space-y-3">
                <a href={`mailto:${c.profile.email}`} className="flex items-center gap-3 hover:text-primary"><Mail className="h-4 w-4 text-primary" /><span dir="ltr">{c.profile.email}</span></a>
                <a href={c.profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-primary"><Github className="h-4 w-4 text-primary" /><span dir="ltr">{c.profile.github.replace("https://", "")}</span></a>
              </div>
            </div>
            <ContactForm email={c.profile.email} />
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} {t(c.profile.name)} · {t(c.footer.text)}</span>
          <div className="flex gap-4">
            <a href={`mailto:${c.profile.email}`} aria-label="Email"><Mail className="h-4 w-4" /></a>
            <a href={c.profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github className="h-4 w-4" /></a>
          </div>
        </div>
      </footer>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-border bg-card">
          {open && <DeepDive p={open} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SectionTitle({ k, title }: { k: string; title: string }) {
  return (
    <div>
      <span className="font-mono text-xs text-primary">// {k}</span>
      <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
    </div>
  );
}

function StatusTag({ s }: { s: ProjectStatus }) {
  const { t } = useLang();
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs">
      <span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${statusColor[s]}`} /><span className={`relative h-2 w-2 rounded-full ${statusColor[s]}`} /></span>
      {t(ui[`status_${s}`])}
    </span>
  );
}

function ProjectCard({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const { t } = useLang();
  const [pos, setPos] = useState({ x: -999, y: -999 });
  return (
    <article
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }); }}
      onMouseLeave={() => setPos({ x: -999, y: -999 })}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-6 transition hover:border-primary/50 hover:shadow-glow"
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100" style={{ background: `radial-gradient(300px circle at ${pos.x}px ${pos.y}px, color-mix(in oklab, var(--primary) 14%, transparent), transparent 70%)` }} />
      <div className="relative flex items-start justify-between gap-3">
        <StatusTag s={p.status} />
        <a href={p.repo} target="_blank" rel="noreferrer" aria-label="GitHub repo" className="text-muted-foreground hover:text-primary"><Github className="h-4 w-4" /></a>
      </div>
      <span className="relative mt-5 text-xs text-muted-foreground">{t(ui[p.category])}</span>
      <h3 className="relative mt-1 text-xl font-bold">{t(p.name)}</h3>
      <p className="relative mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{t(p.summary)}</p>
      <div className="relative mt-4 flex flex-wrap gap-1.5" dir="ltr">
        {p.tech.slice(0, 4).map((x) => <span key={x} className="rounded border border-border bg-muted px-2 py-0.5 font-mono text-[11px]">{x}</span>)}
      </div>
      <button onClick={onOpen} className="relative mt-5 inline-flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10">
        {t(ui.deepDive)}<ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
      </button>
    </article>
  );
}

function DeepDive({ p }: { p: Project }) {
  const { t } = useLang();
  return (
    <>
      <DialogHeader className="text-start">
        <div><StatusTag s={p.status} /></div>
        <DialogTitle className="text-2xl">{t(p.name)}</DialogTitle>
        <DialogDescription>{t(p.summary)}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-wrap gap-1.5" dir="ltr">
        {p.tech.map((x) => <span key={x} className="rounded border border-border bg-muted px-2 py-0.5 font-mono text-[11px]">{x}</span>)}
      </div>
      <div>
        <h4 className="text-xs font-semibold text-primary">{t(ui.archOverview)}</h4>
        <ol className="mt-3 space-y-2">
          {p.architecture.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-primary/40 font-mono text-xs text-primary">{i + 1}</span>
              <span className="text-sm">{t(s)}</span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h4 className="text-xs font-semibold text-accent">{t(ui.challenges)}</h4>
        <ul className="mt-3 space-y-2">{p.challenges.map((s, i) => <li key={i} className="rounded-lg border border-border bg-background/50 p-3 text-sm">{t(s)}</li>)}</ul>
      </div>
      <div>
        <h4 className="text-xs font-semibold text-warning">{t(ui.milestones)}</h4>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted-foreground">{p.milestones.map((s, i) => <li key={i}>{t(s)}</li>)}</ul>
      </div>
      <a href={p.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary"><Github className="h-4 w-4" />GitHub</a>
    </>
  );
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
    <div className="mt-10">
      <div className="grid gap-4 md:grid-cols-4">
        {stages.map((s, i) => (
          <button key={i} onClick={() => setActive(i)} className={`relative rounded-xl border p-5 text-start transition ${active === i ? "border-primary bg-primary/10 shadow-glow" : "border-border bg-card hover:border-primary/40"}`}>
            <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
            <s.icon className="mt-3 h-6 w-6 text-primary" />
            <h4 className="mt-3 font-semibold">{s[lang]}</h4>
            <p className="mt-1 text-xs text-muted-foreground">{s.d[lang]}</p>
          </button>
        ))}
      </div>
      <div className="relative mt-6 h-1 overflow-hidden rounded-full bg-muted" dir="ltr">
        <div className="bg-gradient-accent h-full transition-all duration-500" style={{ width: `${((active + 1) / stages.length) * 100}%` }} />
        <span className="animate-flow absolute top-0 h-1 w-10 rounded-full bg-foreground/70" />
      </div>
      <div className="mt-4 flex items-center gap-2 font-mono text-xs text-muted-foreground"><Cpu className="h-3.5 w-3.5 text-accent" />{stages.slice(0, active + 1).map((s) => s.en).join(" → ")}</div>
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
  const field = "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:border-primary";
  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-xl border border-border bg-card/50 p-6">
      {(["name", "email"] as const).map((k) => (
        <label key={k} className="block text-sm">
          {t(ui[k])}
          <input type={k === "email" ? "email" : "text"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${field} mt-1.5`} />
          {err[k] && <span className="mt-1 block text-xs text-destructive">{err[k]}</span>}
        </label>
      ))}
      <label className="block text-sm">
        {t(ui.message)}
        <textarea rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className={`${field} mt-1.5`} />
        {err["message"] && <span className="mt-1 block text-xs text-destructive">{err["message"]}</span>}
      </label>
      <button className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"><Send className="h-4 w-4 rtl:-scale-x-100" />{t(ui.send)}</button>
    </form>
  );
}
