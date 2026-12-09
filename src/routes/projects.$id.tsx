import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Github } from "lucide-react";
import { defaultProjects } from "@/data/projects";
import { useContent } from "@/lib/content";
import { useLang, ui } from "@/lib/i18n";
import { coverOf, galleryOf } from "@/lib/projectMedia";
import { Block, StatusTag, Tech } from "@/components/ProjectBits";

export const Route = createFileRoute("/projects/$id")({
  head: ({ params }) => {
    const p = defaultProjects.find((x) => x.id === params.id);
    const title = p ? `${p.name.en} — Case study · Mohsen Haroun` : "Case study · Mohsen Haroun";
    const description = p ? p.summary.en : "Project case study by Mohsen Haroun.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CaseStudy,
});

const wrap = "mx-auto w-full max-w-5xl px-gutter";

function CaseStudy() {
  const { id } = Route.useParams();
  const c = useContent();
  const { lang, setLang, t } = useLang();
  const i = c.projects.findIndex((x) => x.id === id && x.visible);
  const p = c.projects[i];
  const [cur, setCur] = useState(0);
  // Open each case study at its top, not at the scroll position of the projects grid.
  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  const top = (
    <header className="pointer-events-none sticky top-0 z-40 pt-safe">
      <div className={`${wrap} mt-3`}>
        <div className="glass pointer-events-auto flex items-center justify-between gap-2 rounded-2xl p-1.5">
          <Link to="/" hash="projects" className="glass-control inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-small hover:border-primary">
            <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />{t(ui.backToProjects)}
          </Link>
          <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="glass-control h-10 rounded-xl px-3 font-mono text-micro hover:border-primary" aria-label="Switch language">{lang === "en" ? "AR" : "EN"}</button>
        </div>
      </div>
    </header>
  );

  if (!p) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {top}
        <p className={`${wrap} py-[var(--space-5)] text-center text-body text-muted-foreground`}>{t(ui.projectNotFound)}</p>
      </div>
    );
  }

  const shots = galleryOf(p, i).slice(0, 3);
  const shot = shots[cur] ?? shots[0];
  const has = (x?: { en: string; ar: string }) => !!x && !!(x.en || x.ar);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {top}
      <main className={`${wrap} pb-[var(--space-5)]`}>
        <div className="mt-fluid overflow-hidden rounded-2xl border border-border bg-card">
          <img src={coverOf(p, i)} alt={t(p.name)} fetchPriority="high" className="aspect-[16/9] w-full object-cover" />
        </div>
        <div className="mt-fluid flex flex-wrap items-center gap-2">
          <StatusTag s={p.status} />
          <span className="text-micro text-muted-foreground">{t(ui[p.category])}</span>
        </div>
        <h1 className="font-display text-section mt-[var(--space-1)] break-words font-bold">{t(p.name)}</h1>
        <p className="mt-[var(--space-1)] max-w-3xl text-body break-words text-muted-foreground">{t(p.summary)}</p>
        <a href={p.repo} target="_blank" rel="noreferrer" className="glass-control-primary mt-fluid inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-small font-medium"><Github className="h-4 w-4" />{t(ui.viewRepo)}</a>

        {(has(p.problem) || has(p.solution)) && (
          <div className="mt-[var(--space-4)] grid gap-fluid md:grid-cols-2">
            {has(p.problem) && <Panel title={t(ui.problem)} tone="text-warning">{t(p.problem!)}</Panel>}
            {has(p.solution) && <Panel title={t(ui.solution)} tone="text-accent">{t(p.solution!)}</Panel>}
          </div>
        )}

        <div className="mt-fluid rounded-2xl border border-border bg-card p-[var(--space-2)]">
          <Block title={t(ui.techStack)} tone="text-primary"><Tech items={p.tech} /></Block>
        </div>

        {(has(p.currentState) || p.challenges.length > 0) && (
          <div className="mt-fluid rounded-2xl border border-warning/40 bg-card p-[var(--space-2)]">
            <h2 className="text-title font-bold">{t(ui.currentState)}</h2>
            {has(p.currentState) && <p className="mt-2 text-body break-words text-muted-foreground">{t(p.currentState!)}</p>}
            {p.challenges.length > 0 && (
              <div className="mt-fluid"><Block title={t(ui.challenges)} tone="text-accent">
                <ul className="grid gap-2 sm:grid-cols-2">{p.challenges.map((s, k) => <li key={k} className="rounded-lg border border-border bg-background/50 p-3 text-small break-words">{t(s)}</li>)}</ul>
              </Block></div>
            )}
          </div>
        )}

        {p.architecture.length > 0 && (
          <div className="mt-fluid rounded-2xl border border-border bg-card p-[var(--space-2)]">
            <Block title={t(ui.archOverview)} tone="text-primary">
              <ol className="grid gap-2 sm:grid-cols-2">
                {p.architecture.map((s, k) => (
                  <li key={k} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-primary/40 font-mono text-micro text-primary">{k + 1}</span><span className="min-w-0 text-small break-words">{t(s)}</span></li>
                ))}
              </ol>
            </Block>
          </div>
        )}

        {shot && (
          <section className="mt-[var(--space-4)]">
            <h2 className="text-title font-bold">{t(ui.gallery)}</h2>
            <div className="mt-fluid overflow-hidden rounded-2xl border border-border bg-card">
              <img src={shot.src} alt={t(shot.caption)} loading="lazy" className="aspect-[16/10] w-full object-cover" />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {shots.map((s, k) => (
                <button key={k} onClick={() => setCur(k)} aria-pressed={k === cur} className={`overflow-hidden rounded-xl border text-start transition ${k === cur ? "border-primary" : "border-border opacity-70 hover:opacity-100"}`}>
                  <img src={s.src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  <span className="block truncate px-2 py-1 text-micro">{t(s.caption)}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {p.milestones.length > 0 && (
          <div className="mt-fluid"><Block title={t(ui.milestones)} tone="text-warning">
            <ul className="list-inside list-disc space-y-1 text-small text-muted-foreground">{p.milestones.map((s, k) => <li key={k}>{t(s)}</li>)}</ul>
          </Block></div>
        )}
      </main>
    </div>
  );
}

function Panel({ title, tone, children }: { title: string; tone: string; children: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-[var(--space-2)]">
      <h2 className={`text-micro font-semibold ${tone}`}>{title}</h2>
      <p className="mt-2 text-body break-words">{children}</p>
    </div>
  );
}
