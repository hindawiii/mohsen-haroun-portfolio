import type { ReactNode } from "react";
import type { ProjectStatus } from "@/data/projects";
import { useLang, ui } from "@/lib/i18n";

const statusColor: Record<ProjectStatus, string> = { active: "bg-accent", testing: "bg-warning", dev: "bg-primary", live: "bg-accent" };

export function StatusTag({ s }: { s: ProjectStatus }) {
  const { t } = useLang();
  return (
    <span className="glass inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-micro">
      <span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${statusColor[s]}`} /><span className={`relative h-2 w-2 rounded-full ${statusColor[s]}`} /></span>
      {t(ui[`status_${s}`])}
    </span>
  );
}

export function Tech({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-1.5" dir="ltr">{items.map((x) => <span key={x} className="glass-control max-w-full break-words rounded-md px-2 py-0.5 font-mono text-micro">{x}</span>)}</div>;
}

export function Block({ title, tone, children }: { title: string; tone: string; children: ReactNode }) {
  return <div><h4 className={`mb-2 text-micro font-semibold ${tone}`}>{title}</h4>{children}</div>;
}
