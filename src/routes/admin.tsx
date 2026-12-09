import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Download, Eye, EyeOff, Lock, Plus, RotateCcw, Trash2, Upload, ExternalLink, Undo2, Languages, ImagePlus, Link2, X, ShieldCheck, Loader2 } from "lucide-react";
import { defaultContent, isValidContent, normalize, resetContent, setContent, undo, useContent, useHistoryCount, type SiteContent } from "@/lib/content";
import type { L, Project, ProjectCategory, ProjectStatus } from "@/data/projects";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { themes, fonts, type ThemeId, type FontId } from "@/lib/theme";
import { emptyGuard, registerFail, type Guard } from "@/lib/adminGuard";
import { translateText } from "@/lib/translate.functions";
import { coverOf } from "@/lib/projectMedia";
import { portraitSvg } from "@/lib/placeholders";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Mohsen Haroun Portfolio" },
      { name: "description", content: "Private content control panel." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin — Mohsen Haroun Portfolio" },
      { property: "og:description", content: "Private content control panel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

const PIN_KEY = "mh-admin-pin";
const SESSION_KEY = "mh-admin-unlocked";
const GUARD_KEY = "mh-admin-guard";
async function hash(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mh::" + s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}
const readGuard = (): Guard => { try { return { ...emptyGuard, ...(JSON.parse(localStorage.getItem(GUARD_KEY) || "{}") as Partial<Guard>) }; } catch { return emptyGuard; } };

function Admin() {
  const [state, setState] = useState<"loading" | "locked" | "open">("loading");
  useEffect(() => { setState(sessionStorage.getItem(SESSION_KEY) === "1" || localStorage.getItem(SESSION_KEY) === "1" ? "open" : "locked"); }, []);
  if (state === "loading") return <div className="min-h-screen bg-background" />;
  if (state === "locked") return <Login onOpen={() => setState("open")} />;
  return <Panel onLock={() => { sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY); setState("locked"); }} />;
}

function Login({ onOpen }: { onOpen: () => void }) {
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [err, setErr] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  const [guard, setGuard] = useState<Guard>(emptyGuard);
  const [now, setNow] = useState(0);
  useEffect(() => { setIsDefault(!localStorage.getItem(PIN_KEY)); setGuard(readGuard()); setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const wait = Math.max(0, Math.ceil((guard.until - now) / 1000));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wait > 0 || !pin) return;
    const stored = localStorage.getItem(PIN_KEY) ?? (await hash("2026"));
    if ((await hash(pin)) === stored) {
      localStorage.setItem(GUARD_KEY, JSON.stringify(emptyGuard));
      (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, "1");
      onOpen();
    } else {
      const g = registerFail(guard, Date.now());
      localStorage.setItem(GUARD_KEY, JSON.stringify(g)); setGuard(g); setNow(Date.now());
      setErr(g.until > Date.now() ? "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً." : `رمز غير صحيح. تبقّى ${5 - g.fails} محاولات.`);
      setPin("");
    }
  };
  return (
    <div dir="rtl" className="relative grid min-h-[100dvh] place-items-center overflow-hidden bg-background px-gutter pt-safe pb-safe text-foreground">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(circle,black,transparent_70%)]" />
      <div className="bg-conic-accent animate-spin-slow absolute h-[28rem] w-[28rem] rounded-full opacity-20 blur-3xl" />
      <form onSubmit={submit} className="glass relative w-full max-w-sm rounded-3xl p-[var(--space-4)] text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-primary/40 bg-primary/10 shadow-glow"><ShieldCheck className="h-7 w-7 text-primary" /></div>
        <h1 className="font-display mt-4 text-2xl font-bold">لوحة التحكم</h1>
        <p className="mt-1 text-sm text-muted-foreground">أدخل كلمة المرور للمتابعة</p>
        <div className="relative mt-6">
          <input autoFocus type={show ? "text" : "password"} value={pin} disabled={wait > 0} onChange={(e) => { setPin(e.target.value); setErr(""); }} dir="ltr" autoComplete="current-password"
            className="w-full rounded-xl border border-input bg-background/70 py-3 pe-3 ps-11 text-center font-mono text-xl tracking-[0.3em] outline-none focus:border-primary disabled:opacity-50" aria-label="كلمة المرور" />
          <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 start-0 grid w-11 place-items-center text-muted-foreground hover:text-primary" aria-label={show ? "إخفاء" : "إظهار"}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
        <label className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[var(--primary)]" />تذكرني على هذا الجهاز</label>
        {wait > 0 ? <p className="mt-3 text-sm text-warning">الدخول متوقف مؤقتاً — {wait} ثانية</p> : err && <p className="mt-3 text-sm text-destructive">{err}</p>}
        {isDefault && <p className="mt-3 text-xs text-muted-foreground">كلمة المرور الافتراضية: 2026 — غيّرها من تبويب "الأمان".</p>}
        <button disabled={wait > 0} className="glass-control-primary mt-5 w-full rounded-xl py-3 font-semibold disabled:opacity-50">دخول</button>
      </form>
    </div>
  );
}

const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary";

function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return <label className="block text-sm"><span className="mb-1.5 flex items-center justify-between gap-2 text-muted-foreground">{label}</span>{children}</label>;
}

function useTranslate() {
  const fn = useServerFn(translateText);
  const [busy, setBusy] = useState(false);
  const run = async (text: string, to: "en" | "ar") => {
    if (!text.trim()) { toast.error("الحقل المصدر فارغ"); return null; }
    setBusy(true);
    try {
      const r = await fn({ data: { text, to } });
      if (!r.ok) { toast.error("تعذّرت الترجمة، حاول مرة أخرى"); return null; }
      return r.text;
    } catch { toast.error("تعذّرت الترجمة، حاول مرة أخرى"); return null; }
    finally { setBusy(false); }
  };
  return { run, busy };
}
function TrBtn({ busy, onClick, label }: { busy: boolean; onClick: () => void; label: string }) {
  return <button type="button" disabled={busy} onClick={onClick} className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-[11px] text-primary hover:border-primary disabled:opacity-50">{busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Languages className="h-3 w-3" />}{label}</button>;
}

function Bi({ label, value, onChange, area }: { label: string; value: L; onChange: (v: L) => void; area?: boolean }) {
  const El = area ? "textarea" : "input";
  const { run, busy } = useTranslate();
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Field label={<><span>{label} (EN)</span><TrBtn busy={busy} label="AR → EN" onClick={async () => { const r = await run(value.ar, "en"); if (r) onChange({ ...value, en: r }); }} /></>}>
        <El dir="ltr" rows={3} className={inp} value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
      </Field>
      <Field label={<><span>{label} (AR)</span><TrBtn busy={busy} label="EN → AR" onClick={async () => { const r = await run(value.en, "ar"); if (r) onChange({ ...value, ar: r }); }} /></>}>
        <El dir="rtl" rows={3} className={inp} value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} />
      </Field>
    </div>
  );
}
function Card({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-[var(--space-2)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{title}</h2>{actions}</div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
function BiList({ label, items, onChange }: { label: string; items: L[]; onChange: (v: L[]) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between"><span className="text-sm font-medium">{label}</span>
        <button type="button" onClick={() => onChange([...items, { en: "", ar: "" }])} className="inline-flex items-center gap-1 text-xs text-primary"><Plus className="h-3 w-3" />إضافة</button></div>
      {items.map((it, i) => (
        <div key={i} className="flex gap-2">
          <input dir="ltr" placeholder="EN" className={inp} value={it.en} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))} />
          <input dir="rtl" placeholder="AR" className={inp} value={it.ar} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, ar: e.target.value } : x)))} />
          <button type="button" aria-label="حذف" onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}

/** Resize + re-encode an uploaded image so it fits in browser storage. */
async function compressImage(file: File, max = 1400): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext("2d")?.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/webp", 0.82);
  } finally { URL.revokeObjectURL(url); }
}

function ImageField({ label, value, fallback, onChange, aspect = "aspect-video" }: { label: string; value: string; fallback: string; onChange: (v: string) => void; aspect?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <span className="block text-sm text-muted-foreground">{label}</span>
      <div className="flex gap-3">
        <div className={`relative w-28 shrink-0 overflow-hidden rounded-lg border border-border bg-background ${aspect}`}>
          <img src={value || fallback} alt="" className="h-full w-full object-cover" />
          {!value && <span className="absolute inset-x-0 bottom-0 bg-background/80 text-center text-[10px] text-muted-foreground">افتراضية</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs hover:border-primary">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}رفع من الجهاز</button>
            {value && <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1 rounded-md border border-destructive/40 px-2.5 py-1.5 text-xs text-destructive"><X className="h-3.5 w-3.5" />إزالة</button>}
          </div>
          <div className="flex gap-2">
            <input dir="ltr" placeholder="https://… رابط صورة" className={inp} value={url} onChange={(e) => setUrl(e.target.value)} />
            <button type="button" onClick={() => { if (!/^https?:\/\//.test(url)) { toast.error("أدخل رابطاً يبدأ بـ https://"); return; } onChange(url.trim()); setUrl(""); }} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary px-2.5 text-xs"><Link2 className="h-3.5 w-3.5" />تطبيق</button>
          </div>
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = "";
        if (!f) return;
        setBusy(true);
        try { onChange(await compressImage(f)); toast.success("تم رفع الصورة"); } catch { toast.error("تعذّر قراءة الصورة"); } finally { setBusy(false); }
      }} />
    </div>
  );
}

const statuses: [ProjectStatus, string][] = [["active", "قيد التطوير النشط"], ["testing", "نسخة أولية / قيد الاختبار"], ["dev", "قيد التطوير"], ["live", "معرض حي"]];
const cats: [ProjectCategory, string][] = [["ai", "هندسة الذكاء الاصطناعي"], ["fullstack", "ويب متكامل وتجارة"], ["web", "الويب والأنظمة"]];

function Panel({ onLock }: { onLock: () => void }) {
  const c = useContent();
  const steps = useHistoryCount();
  const up = (fn: (d: SiteContent) => SiteContent) => { if (!setContent(fn(structuredClone(c)))) toast.error("مساحة التخزين ممتلئة — صغّر الصور أو استخدم روابط بدلاً من الرفع"); };
  const fileRef = useRef<HTMLInputElement>(null);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey && tag !== "INPUT" && tag !== "TEXTAREA") { e.preventDefault(); if (undo()) toast("تم التراجع"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(c, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const importJson = async (f: File) => {
    try { const d: unknown = JSON.parse(await f.text()); if (!isValidContent(d)) throw new Error(); setContent(normalize(d), { group: false }); toast.success("تم استيراد النسخة الاحتياطية — يمكنك التراجع"); }
    catch { toast.error("ملف غير صالح"); }
  };
  const setProject = (id: string, fn: (p: Project) => Project) => up((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? fn(p) : p)) }));
  const move = (i: number, dir: -1 | 1) => up((d) => { const a = d.projects; const j = i + dir; if (j < 0 || j >= a.length) return d; [a[i], a[j]] = [a[j]!, a[i]!]; return d; });
  const addProject = () => {
    const id = `project-${Date.now()}`;
    up((d) => ({ ...d, projects: [...d.projects, { id, name: { en: "New project", ar: "مشروع جديد" }, category: "ai", tech: [], summary: { en: "", ar: "" }, status: "dev", repo: "https://github.com/hindawiii", visible: false, architecture: [], challenges: [], milestones: [], cover: "", gallery: [], placement: "grid" }] }));
    setSel(id);
  };
  const pi = c.projects.findIndex((x) => x.id === sel);
  const p = c.projects[pi];
  const btn = "glass-control inline-flex items-center gap-1 rounded-xl px-3 py-1.5 hover:border-primary";

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 pt-safe">
        <div className="mx-auto mt-2 max-w-6xl px-gutter">
          <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3 py-2">
            <div className="flex min-w-0 items-center gap-3"><span className="glass-control grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold text-primary">{c.profile.initials}</span><div className="min-w-0"><h1 className="truncate text-sm font-bold">لوحة التحكم</h1><p className="text-xs text-accent">حفظ تلقائي · تزامن فوري</p></div></div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button disabled={!steps} onClick={() => { if (undo()) toast("تم التراجع"); }} className={`${btn} disabled:opacity-40`}><Undo2 className="h-3.5 w-3.5" />تراجع{steps ? ` (${steps})` : ""}</button>
              <Link to="/" target="_blank" className={btn}><ExternalLink className="h-3.5 w-3.5" />عرض الموقع</Link>
              <button onClick={onLock} className="glass-control inline-flex items-center gap-1 rounded-xl px-3 py-1.5"><Lock className="h-3.5 w-3.5" />قفل</button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-gutter py-[var(--space-3)] pb-safe">
        <Tabs defaultValue="projects" dir="rtl">
          <TabsList className="flex h-auto flex-wrap justify-start">
            <TabsTrigger value="projects">المشاريع</TabsTrigger>
            <TabsTrigger value="profile">البيانات والصور</TabsTrigger>
            <TabsTrigger value="hero">الواجهة والأرقام</TabsTrigger>
            <TabsTrigger value="skills">المهارات</TabsTrigger>
            <TabsTrigger value="footer">التواصل والتذييل</TabsTrigger>
            <TabsTrigger value="design">التصميم</TabsTrigger>
            <TabsTrigger value="backup">النسخ الاحتياطي</TabsTrigger>
            <TabsTrigger value="security">الأمان</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="mt-6">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
              <Card title={`المشاريع (${c.projects.length})`} actions={<button onClick={addProject} className="glass-control-primary inline-flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-semibold"><Plus className="h-3.5 w-3.5" />مشروع جديد</button>}>
                {c.projects.length === 0 && <p className="text-sm text-muted-foreground">لا توجد مشاريع. أضف مشروعك الأول.</p>}
                <ul className="space-y-1.5">
                  {c.projects.map((x, i) => (
                    <li key={x.id} className={`flex items-center gap-2 rounded-lg border p-1.5 ${sel === x.id ? "border-primary bg-primary/10" : "border-border"}`}>
                      <img src={coverOf(x, i)} alt="" className="h-8 w-12 shrink-0 rounded object-cover" />
                      <button onClick={() => setSel(x.id)} className={`min-w-0 flex-1 truncate text-start text-sm ${x.visible ? "" : "text-muted-foreground line-through"}`}>{x.name.ar || x.name.en}</button>
                      <button aria-label="إظهار/إخفاء" onClick={() => setProject(x.id, (p) => ({ ...p, visible: !p.visible }))} className="p-1 text-muted-foreground hover:text-primary">{x.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}</button>
                      <button aria-label="أعلى" onClick={() => move(i, -1)} className="p-1 text-muted-foreground hover:text-primary"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button aria-label="أسفل" onClick={() => move(i, 1)} className="p-1 text-muted-foreground hover:text-primary"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </li>
                  ))}
                </ul>
              </Card>
              {p ? (
                <Card title="تعديل المشروع" actions={<button onClick={() => { if (confirm("حذف هذا المشروع؟ يمكنك التراجع لاحقاً.")) { up((d) => ({ ...d, projects: d.projects.filter((y) => y.id !== p.id) })); setSel(null); } }} className="inline-flex items-center gap-1 text-xs text-destructive"><Trash2 className="h-3.5 w-3.5" />حذف</button>}>
                  <Bi label="الاسم" value={p.name} onChange={(v) => setProject(p.id, (x) => ({ ...x, name: v }))} />
                  <Bi label="الملخص" area value={p.summary} onChange={(v) => setProject(p.id, (x) => ({ ...x, summary: v }))} />
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Field label="الحالة"><select className={inp} value={p.status} onChange={(e) => setProject(p.id, (x) => ({ ...x, status: e.target.value as ProjectStatus }))}>{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
                    <Field label="التصنيف"><select className={inp} value={p.category} onChange={(e) => setProject(p.id, (x) => ({ ...x, category: e.target.value as ProjectCategory }))}>{cats.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
                    <Field label="طريقة الظهور"><select className={inp} value={p.placement ?? "grid"} onChange={(e) => setProject(p.id, (x) => ({ ...x, placement: e.target.value as "grid" | "featured" }))}><option value="grid">كارت عادي</option><option value="featured">مميّز (عرض مزدوج)</option></select></Field>
                    <Field label="ظاهر للزوار"><select className={inp} value={p.visible ? "1" : "0"} onChange={(e) => setProject(p.id, (x) => ({ ...x, visible: e.target.value === "1" }))}><option value="1">نعم</option><option value="0">لا</option></select></Field>
                  </div>
                  <p className="text-xs text-muted-foreground">الترتيب في الموقع يتبع ترتيب القائمة — استخدم الأسهم لتغيير الموضع.</p>
                  <Field label="رابط GitHub"><input dir="ltr" className={inp} value={p.repo} onChange={(e) => setProject(p.id, (x) => ({ ...x, repo: e.target.value }))} /></Field>
                  <Field label="التقنيات (افصل بفاصلة)"><TagsInput value={p.tech} onChange={(v) => setProject(p.id, (x) => ({ ...x, tech: v }))} /></Field>
                  <ImageField label="صورة الغلاف" value={p.cover ?? ""} fallback={coverOf({ ...p, cover: "" }, pi)} onChange={(v) => setProject(p.id, (x) => ({ ...x, cover: v }))} />
                  <GalleryEditor items={p.gallery ?? []} onChange={(g) => setProject(p.id, (x) => ({ ...x, gallery: g }))} />
                  <Bi label="المشكلة" area value={p.problem ?? { en: "", ar: "" }} onChange={(v) => setProject(p.id, (x) => ({ ...x, problem: v }))} />
                  <Bi label="الحل" area value={p.solution ?? { en: "", ar: "" }} onChange={(v) => setProject(p.id, (x) => ({ ...x, solution: v }))} />
                  <Bi label="الحالة الحالية (بصراحة)" area value={p.currentState ?? { en: "", ar: "" }} onChange={(v) => setProject(p.id, (x) => ({ ...x, currentState: v }))} />
                  <BiList label="خطوات المعمارية" items={p.architecture} onChange={(v) => setProject(p.id, (x) => ({ ...x, architecture: v }))} />
                  <BiList label="التحديات والحلول" items={p.challenges} onChange={(v) => setProject(p.id, (x) => ({ ...x, challenges: v }))} />
                  <BiList label="المراحل القادمة" items={p.milestones} onChange={(v) => setProject(p.id, (x) => ({ ...x, milestones: v }))} />
                </Card>
              ) : (
                <div className="grid place-items-center rounded-2xl border border-dashed border-border p-10 text-sm text-muted-foreground">اختر مشروعاً لتعديله أو أضف مشروعاً جديداً.</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-6 space-y-4">
            <Card title="الصور الشخصية">
              <div className="grid gap-5 md:grid-cols-3">
                <ImageField label="الصورة المصغرة (الشريط العلوي)" aspect="aspect-square" value={c.media.avatar} fallback={portraitSvg(c.profile.initials)} onChange={(v) => up((d) => { d.media.avatar = v; return d; })} />
                <ImageField label="صورة الواجهة وبطاقة الهوية ثلاثية الأبعاد" aspect="aspect-square" value={c.media.heroPortrait} fallback={defaultContent.media.heroPortrait} onChange={(v) => up((d) => { d.media.heroPortrait = v; return d; })} />
                <ImageField label="الصورة العمودية (نبذة)" aspect="aspect-[3/4]" value={c.media.aboutPortrait} fallback={defaultContent.media.aboutPortrait} onChange={(v) => up((d) => { d.media.aboutPortrait = v; return d; })} />
              </div>
            </Card>
            <Card title="البيانات الشخصية">
              <Bi label="الاسم" value={c.profile.name} onChange={(v) => up((d) => { d.profile.name = v; return d; })} />
              <Bi label="المسمى" value={c.profile.title} onChange={(v) => up((d) => { d.profile.title = v; return d; })} />
              <Bi label="مسمى بطاقة الهوية ثلاثية الأبعاد" value={c.identityCard.role} onChange={(v) => up((d) => { d.identityCard.role = v; return d; })} />
              <Bi label="النبذة" area value={c.profile.bio} onChange={(v) => up((d) => { d.profile.bio = v; return d; })} />
              <Bi label="الحالة" value={c.profile.status} onChange={(v) => up((d) => { d.profile.status = v; return d; })} />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="الحروف المختصرة"><input dir="ltr" maxLength={3} className={inp} value={c.profile.initials} onChange={(e) => up((d) => { d.profile.initials = e.target.value; return d; })} /></Field>
                <Field label="البريد"><input dir="ltr" className={inp} value={c.profile.email} onChange={(e) => up((d) => { d.profile.email = e.target.value; return d; })} /></Field>
                <Field label="GitHub"><input dir="ltr" className={inp} value={c.profile.github} onChange={(e) => up((d) => { d.profile.github = e.target.value; return d; })} /></Field>
                <Field label="LinkedIn"><input type="url" dir="ltr" placeholder="https://www.linkedin.com/in/..." className={inp} value={c.profile.linkedin} onChange={(e) => up((d) => { d.profile.linkedin = e.target.value; return d; })} /></Field>
                <Field label="WhatsApp"><input type="url" dir="ltr" placeholder="https://wa.me/..." className={inp} value={c.profile.whatsapp} onChange={(e) => up((d) => { d.profile.whatsapp = e.target.value; return d; })} /></Field>
                <Field label="رابط السيرة الذاتية"><input dir="ltr" placeholder="https://..." className={inp} value={c.profile.resumeUrl} onChange={(e) => up((d) => { d.profile.resumeUrl = e.target.value; return d; })} /></Field>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="hero" className="mt-6 space-y-4">
            <Card title="الواجهة الرئيسية">
              <Bi label="الشارة" value={c.hero.badge} onChange={(v) => up((d) => { d.hero.badge = v; return d; })} />
              <Bi label="العنوان" area value={c.hero.headline} onChange={(v) => up((d) => { d.hero.headline = v; return d; })} />
              <Bi label="النص الفرعي" area value={c.hero.sub} onChange={(v) => up((d) => { d.hero.sub = v; return d; })} />
              <Field label="شريط التقنيات المتحرك (افصل بفاصلة)"><TagsInput value={c.ticker} onChange={(v) => up((d) => { d.ticker = v; return d; })} /></Field>
            </Card>
            <Card title="الأرقام والإحصاءات (تظهر في قسم نبذة فقط)" actions={<button onClick={() => up((d) => { d.stats.push({ value: "1", label: { en: "New metric", ar: "مقياس جديد" } }); return d; })} className="inline-flex items-center gap-1 text-xs text-primary"><Plus className="h-3 w-3" />إضافة</button>}>
              {c.stats.map((s, i) => (
                <div key={i} className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-[100px_1fr_auto]">
                  <Field label="القيمة"><input dir="ltr" className={inp} value={s.value} onChange={(e) => up((d) => { d.stats[i]!.value = e.target.value; return d; })} /></Field>
                  <Bi label="الوصف" value={s.label} onChange={(v) => up((d) => { d.stats[i]!.label = v; return d; })} />
                  <button aria-label="حذف" onClick={() => up((d) => { d.stats.splice(i, 1); return d; })} className="self-end p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="mt-6 space-y-4">
            {c.skills.map((g, i) => (
              <Card key={i} title={g.group.ar || `مجموعة ${i + 1}`} actions={<button onClick={() => up((d) => { d.skills.splice(i, 1); return d; })} className="text-xs text-destructive">حذف</button>}>
                <Bi label="اسم المجموعة" value={g.group} onChange={(v) => up((d) => { d.skills[i]!.group = v; return d; })} />
                <Field label="المهارات (افصل بفاصلة)"><TagsInput value={g.items} onChange={(v) => up((d) => { d.skills[i]!.items = v; return d; })} /></Field>
              </Card>
            ))}
            <button onClick={() => up((d) => { d.skills.push({ group: { en: "New group", ar: "مجموعة جديدة" }, items: [] }); return d; })} className="glass-control inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm"><Plus className="h-4 w-4" />إضافة مجموعة</button>
          </TabsContent>

          <TabsContent value="footer" className="mt-6">
            <Card title="التواصل والتذييل">
              <Bi label="نص قسم التواصل" area value={c.footer.contactBlurb} onChange={(v) => up((d) => { d.footer.contactBlurb = v; return d; })} />
              <Bi label="نص التذييل" value={c.footer.text} onChange={(v) => up((d) => { d.footer.text = v; return d; })} />
            </Card>
          </TabsContent>

          <TabsContent value="design" className="mt-6 space-y-4">
            <Card title="قوالب الألوان">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {(Object.keys(themes) as ThemeId[]).map((id) => {
                  const th = themes[id];
                  return (
                    <button key={id} onClick={() => up((d) => { d.theme = { ...d.theme, preset: id, primary: th.primary, accent: th.accent }; return d; })} className={`rounded-xl border p-3 text-start transition ${c.theme.preset === id ? "border-primary shadow-glow" : "border-border hover:border-primary/50"}`}>
                      <div className="flex h-10 overflow-hidden rounded-lg">{th.swatch.map((s) => <span key={s} className="flex-1" style={{ background: s }} />)}</div>
                      <span className="mt-2 block text-sm font-medium" dir="ltr">{th.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["primary", "accent"] as const).map((k) => (
                  <Field key={k} label={k === "primary" ? "اللون الأساسي" : "اللون الفرعي"}>
                    <div className="flex items-center gap-2"><input type="color" value={c.theme[k]} onChange={(e) => up((d) => { d.theme[k] = e.target.value; return d; })} className="h-10 w-14 cursor-pointer rounded border border-border bg-background" /><input dir="ltr" className={inp} value={c.theme[k]} onChange={(e) => up((d) => { d.theme[k] = e.target.value; return d; })} /></div>
                  </Field>
                ))}
              </div>
            </Card>
            <Card title="قوالب الخطوط">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {(Object.keys(fonts) as FontId[]).map((id) => (
                  <button key={id} onClick={() => up((d) => { d.theme.font = id; return d; })} className={`rounded-xl border p-4 text-start ${c.theme.font === id ? "border-primary shadow-glow" : "border-border hover:border-primary/50"}`}>
                    <span className="block text-2xl" style={{ fontFamily: fonts[id].display }} dir="ltr">Aa Mohsen</span>
                    <span className="mt-1 block text-lg" style={{ fontFamily: fonts[id].ar }}>محسن هارون</span>
                    <span className="mt-2 block text-xs text-muted-foreground" dir="ltr">{fonts[id].label}</span>
                  </button>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="backup" className="mt-6">
            <Card title="النسخ الاحتياطي وسجل التراجع">
              <p className="text-sm text-muted-foreground">لديك {steps} خطوة يمكن التراجع عنها في هذه الجلسة (أو اضغط Ctrl+Z خارج الحقول).</p>
              <div className="flex flex-wrap gap-2 text-sm">
                <button disabled={!steps} onClick={() => { if (undo()) toast("تم التراجع"); }} className={`${btn} disabled:opacity-40`}><Undo2 className="h-4 w-4" />تراجع خطوة</button>
                <button onClick={exportJson} className={btn}><Download className="h-4 w-4" />تصدير نسخة JSON</button>
                <button onClick={() => fileRef.current?.click()} className={btn}><Upload className="h-4 w-4" />استيراد JSON</button>
                <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = ""; }} />
                <button onClick={() => { if (confirm("استعادة ضبط المصنع؟ يُنصح بتصدير نسخة أولاً. يمكنك التراجع بعدها في هذه الجلسة.")) { resetContent(); toast("تمت استعادة المحتوى الافتراضي"); } }} className="glass-control inline-flex items-center gap-1 rounded-xl border-destructive/50 px-3 py-1.5 text-destructive"><RotateCcw className="h-4 w-4" />ضبط المصنع</button>
              </div>
              <p className="text-xs text-muted-foreground">يُحفظ المحتوى في هذا المتصفح. لنقله لجهاز آخر استخدم التصدير والاستيراد. المحتوى الافتراضي يحتوي {defaultContent.projects.length} مشاريع.</p>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="mt-6"><PinSettings /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function GalleryEditor({ items, onChange }: { items: { src: string; caption: L }[]; onChange: (v: { src: string; caption: L }[]) => void }) {
  return (
    <div className="space-y-3 rounded-xl border border-border p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">معرض الصور (نافذة التفاصيل)</span>
        <button type="button" onClick={() => onChange([...items, { src: "", caption: { en: "App interface", ar: "واجهة التطبيق" } }])} className="inline-flex items-center gap-1 text-xs text-primary"><Plus className="h-3 w-3" />صورة</button>
      </div>
      {items.length === 0 && <p className="text-xs text-muted-foreground">يعرض الموقع حالياً 3 صور افتراضية: الواجهة، المعمارية، مخرج النظام.</p>}
      {items.map((g, i) => (
        <div key={i} className="space-y-2 rounded-lg bg-background/40 p-2">
          <div className="flex justify-end"><button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-xs text-destructive">حذف الصورة</button></div>
          <ImageField label={`صورة ${i + 1}`} value={g.src} fallback={portraitSvg("+")} onChange={(v) => onChange(items.map((x, j) => (j === i ? { ...x, src: v } : x)))} />
          <Bi label="التعليق" value={g.caption} onChange={(v) => onChange(items.map((x, j) => (j === i ? { ...x, caption: v } : x)))} />
        </div>
      ))}
    </div>
  );
}

function TagsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join(", "));
  useEffect(() => { setText(value.join(", ")); }, [value.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  return <input dir="ltr" className={inp} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(text.split(",").map((s) => s.trim()).filter(Boolean))} />;
}

function PinSettings() {
  const [a, setA] = useState(""); const [b, setB] = useState(""); const [show, setShow] = useState(false);
  const save = async () => {
    if (a.length < 4 || a.length > 32) { toast.error("كلمة المرور من 4 إلى 32 حرفاً"); return; }
    if (a !== b) { toast.error("كلمتا المرور غير متطابقتين"); return; }
    localStorage.setItem(PIN_KEY, await hash(a)); setA(""); setB(""); toast.success("تم تغيير كلمة المرور");
  };
  return (
    <Card title="تغيير كلمة مرور اللوحة" actions={<button type="button" onClick={() => setShow(!show)} className="inline-flex items-center gap-1 text-xs text-muted-foreground">{show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}{show ? "إخفاء" : "إظهار"}</button>}>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="كلمة المرور الجديدة"><input type={show ? "text" : "password"} dir="ltr" className={inp} value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="تأكيد كلمة المرور"><input type={show ? "text" : "password"} dir="ltr" className={inp} value={b} onChange={(e) => setB(e.target.value)} /></Field>
      </div>
      <p className="text-xs text-muted-foreground">بعد 5 محاولات خاطئة يتوقف الدخول 30 ثانية، وتتضاعف المدة مع كل تكرار.</p>
      <button onClick={() => void save()} className="glass-control-primary rounded-xl px-4 py-2 text-sm font-semibold">حفظ</button>
    </Card>
  );
}
