import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Download, Eye, EyeOff, Lock, Plus, RotateCcw, Trash2, Upload, ExternalLink } from "lucide-react";
import { defaultContent, isValidContent, resetContent, setContent, useContent, type SiteContent } from "@/lib/content";
import type { L, Project, ProjectCategory, ProjectStatus } from "@/data/projects";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
async function hash(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mh::" + s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

function Admin() {
  const [state, setState] = useState<"loading" | "locked" | "open">("loading");
  useEffect(() => { setState(sessionStorage.getItem(SESSION_KEY) === "1" ? "open" : "locked"); }, []);
  if (state === "loading") return <div className="min-h-screen bg-background" />;
  if (state === "locked") return <PinGate onOpen={() => setState("open")} />;
  return <Panel onLock={() => { sessionStorage.removeItem(SESSION_KEY); setState("locked"); }} />;
}

function PinGate({ onOpen }: { onOpen: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);
  const [isDefault, setIsDefault] = useState(true);
  useEffect(() => { setIsDefault(!localStorage.getItem(PIN_KEY)); }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const stored = localStorage.getItem(PIN_KEY) ?? (await hash("2026"));
    if ((await hash(pin)) === stored) { sessionStorage.setItem(SESSION_KEY, "1"); onOpen(); }
    else { setErr(true); setPin(""); }
  };
  return (
    <div dir="rtl" className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center shadow-glow">
        <Lock className="mx-auto h-8 w-8 text-primary" />
        <h1 className="mt-4 text-xl font-bold">لوحة التحكم</h1>
        <p className="mt-1 text-sm text-muted-foreground">أدخل رمز المطوّر للمتابعة</p>
        <input autoFocus inputMode="numeric" type="password" value={pin} onChange={(e) => { setPin(e.target.value); setErr(false); }} dir="ltr"
          className="mt-6 w-full rounded-lg border border-input bg-background px-3 py-3 text-center font-mono text-2xl tracking-[0.5em] outline-none focus:border-primary" aria-label="PIN" />
        {err && <p className="mt-2 text-sm text-destructive">رمز غير صحيح، حاول مرة أخرى.</p>}
        {isDefault && <p className="mt-3 text-xs text-muted-foreground">الرمز الافتراضي: 2026 — غيّره من الإعدادات بعد الدخول.</p>}
        <button className="mt-5 w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground">دخول</button>
      </form>
    </div>
  );
}

const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm"><span className="mb-1.5 block text-muted-foreground">{label}</span>{children}</label>;
}
function Bi({ label, value, onChange, area }: { label: string; value: L; onChange: (v: L) => void; area?: boolean }) {
  const El = area ? "textarea" : "input";
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Field label={`${label} (EN)`}><El dir="ltr" rows={3} className={inp} value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} /></Field>
      <Field label={`${label} (AR)`}><El dir="rtl" rows={3} className={inp} value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} /></Field>
    </div>
  );
}
function Card({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold">{title}</h2>{actions}</div>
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

const statuses: [ProjectStatus, string][] = [["active", "قيد التطوير النشط"], ["testing", "نسخة أولية / قيد الاختبار"], ["dev", "قيد التطوير"], ["live", "معرض حي"]];
const cats: [ProjectCategory, string][] = [["ai", "هندسة الذكاء الاصطناعي"], ["fullstack", "ويب متكامل وتجارة"], ["web", "الويب والأنظمة"]];

function Panel({ onLock }: { onLock: () => void }) {
  const c = useContent();
  const up = (fn: (d: SiteContent) => SiteContent) => setContent(fn(structuredClone(c)));
  const fileRef = useRef<HTMLInputElement>(null);
  const [sel, setSel] = useState<string | null>(null);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(c, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "portfolio-content.json"; a.click(); URL.revokeObjectURL(url);
  };
  const importJson = async (f: File) => {
    try { const d: unknown = JSON.parse(await f.text()); if (!isValidContent(d)) throw new Error(); setContent(d); toast.success("تم استيراد المحتوى"); }
    catch { toast.error("ملف غير صالح"); }
  };
  const setProject = (id: string, fn: (p: Project) => Project) => up((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? fn(p) : p)) }));
  const move = (i: number, dir: -1 | 1) => up((d) => { const a = d.projects; const j = i + dir; if (j < 0 || j >= a.length) return d; [a[i], a[j]] = [a[j]!, a[i]!]; return d; });
  const addProject = () => {
    const id = `project-${Date.now()}`;
    up((d) => ({ ...d, projects: [...d.projects, { id, name: { en: "New project", ar: "مشروع جديد" }, category: "ai", tech: [], summary: { en: "", ar: "" }, status: "dev", repo: "https://github.com/hindawiii", visible: false, architecture: [], challenges: [], milestones: [] }] }));
    setSel(id);
  };
  const p = c.projects.find((x) => x.id === sel);

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg border border-primary/40 font-mono text-xs font-bold text-primary">MH</span><div><h1 className="text-sm font-bold">لوحة التحكم</h1><p className="text-xs text-accent">تُحفظ التعديلات تلقائياً</p></div></div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link to="/" target="_blank" className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5"><ExternalLink className="h-3.5 w-3.5" />عرض الموقع</Link>
            <button onClick={exportJson} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5"><Download className="h-3.5 w-3.5" />تصدير JSON</button>
            <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5"><Upload className="h-3.5 w-3.5" />استيراد JSON</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = ""; }} />
            <button onClick={() => { if (confirm("استعادة المحتوى الافتراضي؟ ستفقد كل التعديلات.")) { resetContent(); toast("تمت الاستعادة"); } }} className="inline-flex items-center gap-1 rounded-md border border-destructive/50 px-2.5 py-1.5 text-destructive"><RotateCcw className="h-3.5 w-3.5" />الافتراضي</button>
            <button onClick={onLock} className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-1.5"><Lock className="h-3.5 w-3.5" />قفل</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <Tabs defaultValue="projects" dir="rtl">
          <TabsList className="flex h-auto flex-wrap justify-start">
            <TabsTrigger value="projects">المشاريع</TabsTrigger>
            <TabsTrigger value="profile">البيانات الشخصية</TabsTrigger>
            <TabsTrigger value="hero">الواجهة الرئيسية</TabsTrigger>
            <TabsTrigger value="skills">المهارات</TabsTrigger>
            <TabsTrigger value="footer">التواصل والتذييل</TabsTrigger>
            <TabsTrigger value="settings">الإعدادات</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
              <Card title={`المشاريع (${c.projects.length})`} actions={<button onClick={addProject} className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Plus className="h-3.5 w-3.5" />جديد</button>}>
                {c.projects.length === 0 && <p className="text-sm text-muted-foreground">لا توجد مشاريع. أضف مشروعك الأول.</p>}
                <ul className="space-y-1.5">
                  {c.projects.map((x, i) => (
                    <li key={x.id} className={`flex items-center gap-1 rounded-md border px-2 py-1.5 ${sel === x.id ? "border-primary bg-primary/10" : "border-border"}`}>
                      <button onClick={() => setSel(x.id)} className={`flex-1 truncate text-start text-sm ${x.visible ? "" : "text-muted-foreground line-through"}`}>{x.name.ar || x.name.en}</button>
                      <button aria-label="إظهار/إخفاء" onClick={() => setProject(x.id, (p) => ({ ...p, visible: !p.visible }))} className="p-1 text-muted-foreground hover:text-primary">{x.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}</button>
                      <button aria-label="أعلى" onClick={() => move(i, -1)} className="p-1 text-muted-foreground hover:text-primary"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button aria-label="أسفل" onClick={() => move(i, 1)} className="p-1 text-muted-foreground hover:text-primary"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </li>
                  ))}
                </ul>
              </Card>
              {p ? (
                <Card title="تعديل المشروع" actions={<button onClick={() => { if (confirm("حذف هذا المشروع؟")) { up((d) => ({ ...d, projects: d.projects.filter((y) => y.id !== p.id) })); setSel(null); } }} className="inline-flex items-center gap-1 text-xs text-destructive"><Trash2 className="h-3.5 w-3.5" />حذف</button>}>
                  <Bi label="الاسم" value={p.name} onChange={(v) => setProject(p.id, (x) => ({ ...x, name: v }))} />
                  <Bi label="الملخص" area value={p.summary} onChange={(v) => setProject(p.id, (x) => ({ ...x, summary: v }))} />
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="الحالة"><select className={inp} value={p.status} onChange={(e) => setProject(p.id, (x) => ({ ...x, status: e.target.value as ProjectStatus }))}>{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
                    <Field label="التصنيف"><select className={inp} value={p.category} onChange={(e) => setProject(p.id, (x) => ({ ...x, category: e.target.value as ProjectCategory }))}>{cats.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
                    <Field label="ظاهر للزوار"><select className={inp} value={p.visible ? "1" : "0"} onChange={(e) => setProject(p.id, (x) => ({ ...x, visible: e.target.value === "1" }))}><option value="1">نعم</option><option value="0">لا</option></select></Field>
                  </div>
                  <Field label="رابط GitHub"><input dir="ltr" className={inp} value={p.repo} onChange={(e) => setProject(p.id, (x) => ({ ...x, repo: e.target.value }))} /></Field>
                  <Field label="التقنيات (افصل بفاصلة)"><TagsInput value={p.tech} onChange={(v) => setProject(p.id, (x) => ({ ...x, tech: v }))} /></Field>
                  <BiList label="خطوات المعمارية" items={p.architecture} onChange={(v) => setProject(p.id, (x) => ({ ...x, architecture: v }))} />
                  <BiList label="التحديات والحلول" items={p.challenges} onChange={(v) => setProject(p.id, (x) => ({ ...x, challenges: v }))} />
                  <BiList label="المراحل القادمة" items={p.milestones} onChange={(v) => setProject(p.id, (x) => ({ ...x, milestones: v }))} />
                </Card>
              ) : (
                <div className="grid place-items-center rounded-xl border border-dashed border-border p-10 text-sm text-muted-foreground">اختر مشروعاً لتعديله أو أضف مشروعاً جديداً.</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <Card title="البيانات الشخصية">
              <Bi label="الاسم" value={c.profile.name} onChange={(v) => up((d) => { d.profile.name = v; return d; })} />
              <Bi label="المسمى" value={c.profile.title} onChange={(v) => up((d) => { d.profile.title = v; return d; })} />
              <Bi label="النبذة" area value={c.profile.bio} onChange={(v) => up((d) => { d.profile.bio = v; return d; })} />
              <Bi label="الحالة" value={c.profile.status} onChange={(v) => up((d) => { d.profile.status = v; return d; })} />
              <div className="grid gap-3 md:grid-cols-3">
                <Field label="البريد"><input dir="ltr" className={inp} value={c.profile.email} onChange={(e) => up((d) => { d.profile.email = e.target.value; return d; })} /></Field>
                <Field label="GitHub"><input dir="ltr" className={inp} value={c.profile.github} onChange={(e) => up((d) => { d.profile.github = e.target.value; return d; })} /></Field>
                <Field label="رابط السيرة الذاتية"><input dir="ltr" placeholder="https://..." className={inp} value={c.profile.resumeUrl} onChange={(e) => up((d) => { d.profile.resumeUrl = e.target.value; return d; })} /></Field>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="hero" className="mt-6">
            <Card title="الواجهة الرئيسية">
              <Bi label="الشارة" value={c.hero.badge} onChange={(v) => up((d) => { d.hero.badge = v; return d; })} />
              <Bi label="العنوان" area value={c.hero.headline} onChange={(v) => up((d) => { d.hero.headline = v; return d; })} />
              <Bi label="النص الفرعي" area value={c.hero.sub} onChange={(v) => up((d) => { d.hero.sub = v; return d; })} />
              <Field label="شريط التقنيات المتحرك (افصل بفاصلة)"><TagsInput value={c.ticker} onChange={(v) => up((d) => { d.ticker = v; return d; })} /></Field>
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="mt-6 space-y-4">
            {c.skills.map((g, i) => (
              <Card key={i} title={g.group.ar || `مجموعة ${i + 1}`} actions={<button onClick={() => up((d) => { d.skills.splice(i, 1); return d; })} className="text-xs text-destructive">حذف</button>}>
                <Bi label="اسم المجموعة" value={g.group} onChange={(v) => up((d) => { d.skills[i]!.group = v; return d; })} />
                <Field label="المهارات (افصل بفاصلة)"><TagsInput value={g.items} onChange={(v) => up((d) => { d.skills[i]!.items = v; return d; })} /></Field>
              </Card>
            ))}
            <button onClick={() => up((d) => { d.skills.push({ group: { en: "New group", ar: "مجموعة جديدة" }, items: [] }); return d; })} className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm"><Plus className="h-4 w-4" />إضافة مجموعة</button>
          </TabsContent>

          <TabsContent value="footer" className="mt-6">
            <Card title="التواصل والتذييل">
              <Bi label="نص قسم التواصل" area value={c.footer.contactBlurb} onChange={(v) => up((d) => { d.footer.contactBlurb = v; return d; })} />
              <Bi label="نص التذييل" value={c.footer.text} onChange={(v) => up((d) => { d.footer.text = v; return d; })} />
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-6"><PinSettings /></TabsContent>
        </Tabs>
        <p className="mt-8 text-xs text-muted-foreground">ملاحظة: يُحفظ المحتوى في هذا المتصفح. لنقله لجهاز آخر استخدم التصدير والاستيراد. المحتوى الافتراضي يحتوي {defaultContent.projects.length} مشاريع.</p>
      </main>
    </div>
  );
}

function TagsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join(", "));
  useEffect(() => { setText(value.join(", ")); }, [value.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  return <input dir="ltr" className={inp} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(text.split(",").map((s) => s.trim()).filter(Boolean))} />;
}

function PinSettings() {
  const [a, setA] = useState(""); const [b, setB] = useState("");
  const save = async () => {
    if (!/^\d{4,8}$/.test(a)) { toast.error("الرمز يجب أن يكون من 4 إلى 8 أرقام"); return; }
    if (a !== b) { toast.error("الرمزان غير متطابقين"); return; }
    localStorage.setItem(PIN_KEY, await hash(a)); setA(""); setB(""); toast.success("تم تغيير الرمز");
  };
  return (
    <Card title="تغيير رمز الدخول">
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="الرمز الجديد"><input type="password" inputMode="numeric" dir="ltr" className={inp} value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="تأكيد الرمز"><input type="password" inputMode="numeric" dir="ltr" className={inp} value={b} onChange={(e) => setB(e.target.value)} /></Field>
      </div>
      <button onClick={() => void save()} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">حفظ الرمز</button>
    </Card>
  );
}
