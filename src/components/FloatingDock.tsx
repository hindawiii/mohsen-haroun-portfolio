import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUp, Eraser, LoaderCircle, Send, Sparkles, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { askCopilot } from "@/lib/copilot.functions";
import { useContent, type SiteContent } from "@/lib/content";
import { useLang, ui } from "@/lib/i18n";
import { SCROLL_TOP_DELAY_MS, shouldShowScrollTop } from "@/lib/scroll";
import { portraitSvg } from "@/lib/placeholders";
import { cn } from "@/lib/utils";
import type { L, ProjectStatus } from "@/data/projects";

const statusLabels: Record<ProjectStatus, L> = {
  active: ui.status_active,
  testing: ui.status_testing,
  dev: ui.status_dev,
  live: ui.status_live,
};

type ChatMessage = { role: "user" | "assistant"; content: string };

function portfolioSnapshot(c: SiteContent, t: (value: L) => string) {
  return {
    profile: {
      name: t(c.profile.name),
      title: t(c.profile.title),
      bio: t(c.profile.bio),
      status: t(c.profile.status),
      email: c.profile.email,
      github: c.profile.github,
    },
    skills: c.skills.map((group) => ({ group: t(group.group), items: group.items })),
    projects: c.projects.filter((project) => project.visible).slice(0, 12).map((project) => ({
      name: t(project.name),
      category: t(ui[project.category]),
      status: t(statusLabels[project.status]),
      summary: t(project.summary),
      tech: project.tech,
      architecture: project.architecture.map(t),
      challenges: project.challenges.map(t),
      milestones: project.milestones.map(t),
    })),
  };
}

function ScrollToTop() {
  const { t } = useLang();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let footerVisible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(shouldShowScrollTop(window.scrollY, window.innerHeight, footerVisible)), SCROLL_TOP_DELAY_MS);
    };
    const footer = document.querySelector("[data-site-footer]");
    const io = footer ? new IntersectionObserver(([entry]) => { footerVisible = entry?.isIntersecting === true; update(); }) : null;
    if (footer) io?.observe(footer);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { clearTimeout(timer); io?.disconnect(); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  return (
    <div className={cn("dock-scroll-wrap", visible && "is-visible")} aria-hidden={!visible}>
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="glass-control grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition-all duration-300 before:absolute before:-inset-1 before:content-[''] relative hover:-translate-y-0.5 hover:border-primary/60 hover:text-primary active:scale-95"
        aria-label={t(ui.scrollTop)}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}

function Copilot() {
  const c = useContent();
  const { lang, t } = useLang();
  const ask = useServerFn(askCopilot);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const suggestions = [ui.qHarfi, ui.qWasm, ui.qSkills, ui.qHire];

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async (raw: string) => {
    const question = raw.trim();
    if (!question || sending) return;
    const previous = messages;
    const userMessage: ChatMessage = { role: "user", content: question };
    setMessages([...previous, userMessage]);
    setDraft("");
    setError("");
    setSending(true);
    try {
      const result = await ask({
        data: {
          lang,
          message: question,
          history: previous.slice(-8).map((message) => ({ ...message, content: message.content.slice(0, 2400) })),
          portfolio: portfolioSnapshot(c, t),
        },
      });
      if (!result.ok) throw new Error(result.error);
      setMessages([...previous, userMessage, { role: "assistant", content: result.text }]);
    } catch {
      setMessages(previous);
      setDraft(question);
      setError(t(ui.copilotError));
    } finally {
      setSending(false);
    }
  };

  const clear = () => {
    setMessages([]);
    setDraft("");
    setError("");
    inputRef.current?.focus();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="glass-control group relative grid h-12 w-12 place-items-center rounded-2xl text-primary shadow-glow transition-all duration-300 hover:-translate-y-1 hover:border-primary/70 active:scale-95"
          aria-label={t(ui.copilotOpen)}
        >
          <Sparkles className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
          <span className="absolute end-1 top-1 flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-md bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-md bg-accent" />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={16}
        collisionPadding={20}
        aria-labelledby="copilot-title"
        aria-describedby="copilot-description"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
        className="glass z-[70] flex h-[min(35rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border-primary/25 bg-background/90 p-0 shadow-card backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 border-b border-border/70 p-3">
          <img src={c.media.avatar || c.media.heroPortrait || portraitSvg(c.profile.initials)} alt="" className="h-11 w-11 shrink-0 rounded-xl border border-primary/30 object-cover" />
          <div className="min-w-0 flex-1">
            <h2 id="copilot-title" className="truncate text-small font-semibold">{t(ui.copilot)}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-micro text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-md bg-accent" />{t(ui.copilotOnline)}
            </p>
          </div>
          <button type="button" onClick={clear} disabled={sending || messages.length === 0} className="glass-control grid h-11 w-11 shrink-0 place-items-center rounded-xl disabled:opacity-40" aria-label={t(ui.copilotClear)}>
            <Eraser className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setOpen(false)} className="glass-control grid h-11 w-11 shrink-0 place-items-center rounded-xl" aria-label={t(ui.copilotClose)}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <p id="copilot-description" className="sr-only">{t(ui.copilotDescription)}</p>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-3" aria-live="polite">
          <div className="max-w-[92%] rounded-2xl rounded-ss-md border border-border bg-muted/50 p-3 text-small leading-6 text-muted-foreground">
            {t(ui.copilotWelcome)}
          </div>
          <div className="mt-3 space-y-3">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                dir="auto"
                className={cn(
                  "max-w-[92%] whitespace-pre-wrap break-words rounded-2xl p-3 text-small leading-6",
                  message.role === "user"
                    ? "ms-auto rounded-se-md border border-primary/25 bg-primary/15"
                    : "rounded-ss-md border border-border bg-muted/50 text-muted-foreground",
                )}
              >
                {message.content.replace(/\*\*/g, "")}
              </div>
            ))}
            {sending && (
              <div className="flex w-fit items-center gap-2 rounded-2xl rounded-ss-md border border-border bg-muted/50 p-3 text-small text-muted-foreground">
                <LoaderCircle className="h-4 w-4 animate-spin text-primary" />{t(ui.copilotThinking)}
              </div>
            )}
          </div>
          {messages.length === 0 && !sending && (
            <div className="mt-4">
              <p className="mb-2 text-micro font-medium text-muted-foreground">{t(ui.copilotSuggested)}</p>
              <div className="grid gap-2">
                {suggestions.map((question) => (
                  <button key={question.en} type="button" onClick={() => void send(t(question))} className="glass-control rounded-xl px-3 py-2.5 text-start text-micro leading-5 transition-colors hover:border-primary/50 hover:text-primary">
                    {t(question)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={(event) => { event.preventDefault(); void send(draft); }} className="border-t border-border/70 p-3">
          {error && <p role="alert" className="mb-2 text-micro leading-5 text-destructive">{error}</p>}
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={1}
              value={draft}
              maxLength={1200}
              disabled={sending}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
              placeholder={t(ui.copilotPlaceholder)}
              aria-label={t(ui.copilotPlaceholder)}
              className="max-h-24 min-h-12 flex-1 resize-none rounded-xl border border-input bg-card/70 px-3 py-3 text-small outline-none transition-colors placeholder:text-muted-foreground focus:border-primary disabled:opacity-60"
            />
            <button type="submit" disabled={sending || !draft.trim()} className="glass-control-primary grid h-12 w-12 shrink-0 place-items-center rounded-xl disabled:opacity-40" aria-label={t(ui.copilotSend)}>
              {sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 rtl:-scale-x-100" />}
            </button>
          </div>
          <p className="mt-2 text-micro leading-4 text-muted-foreground">{t(ui.copilotDisclaimer)}</p>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export function FloatingDock() {
  const { t } = useLang();
  return (
    <aside className="floating-dock" aria-label={t(ui.floatingTools)}>
      <Copilot />
      <ScrollToTop />
    </aside>
  );
}
