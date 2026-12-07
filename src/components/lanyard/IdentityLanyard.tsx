import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { Github, Mail, Rotate3D } from "lucide-react";
import { defaultContent, useContent } from "@/lib/content";
import { useLang, ui } from "@/lib/i18n";
import { shouldUseStaticLanyard, type LanyardCapabilities } from "./lanyardMode";
import { Button } from "@/components/ui/button";

const LanyardScene = lazy(() => import("./LanyardScene"));

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

function detectCapabilities(): LanyardCapabilities {
  const navigatorWithHints = navigator as NavigatorWithHints;
  const canvas = document.createElement("canvas");
  const capabilities: LanyardCapabilities = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: navigatorWithHints.connection?.saveData === true,
    webgl: Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")),
  };
  if (navigatorWithHints.deviceMemory !== undefined) capabilities.deviceMemory = navigatorWithHints.deviceMemory;
  if (navigator.hardwareConcurrency) capabilities.hardwareConcurrency = navigator.hardwareConcurrency;
  return capabilities;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function useQrCode(value: string) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value, { width: 320, margin: 1, errorCorrectionLevel: "M" }).then((url) => {
      if (active) setSrc(url);
    }).catch(() => { if (active) setSrc(""); });
    return () => { active = false; };
  }, [value]);
  return src;
}

function StaticIdentityCard({ reducedMotion }: { reducedMotion: boolean }) {
  const c = useContent();
  const { lang, t } = useLang();
  const [flipped, setFlipped] = useState(false);
  const portrait = c.media.heroPortrait || defaultContent.media.heroPortrait;
  const qr = useQrCode(c.profile.github);
  return (
    <div data-scene-ready="static" className="relative mx-auto w-full max-w-[22rem]">
      <div className="grid h-[25rem] place-items-center sm:h-[28rem]" style={{ perspective: "1000px" }}>
        <div className="relative h-[21rem] w-[14.5rem] sm:h-[23rem] sm:w-[15.5rem]" style={{ transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0" style={{ transform: `rotateY(${flipped ? 180 : 0}deg)`, transformStyle: "preserve-3d", transition: reducedMotion ? "none" : "transform 550ms cubic-bezier(.2,.8,.2,1)" }}>
            <div className="glass absolute inset-0 overflow-hidden rounded-[2rem] p-4" style={{ backfaceVisibility: "hidden" }}>
              <div className="flex items-center justify-between font-mono text-micro text-primary" dir="ltr"><span>MH / IDENTITY</span><span>AI SYSTEMS</span></div>
              <img src={portrait} alt={`${t(ui.portraitAlt)} ${t(c.profile.name)}`} className="mt-4 h-36 w-full rounded-xl border border-primary/40 object-cover sm:h-40" />
              <h2 className="mt-5 text-center text-title font-bold">{t(c.profile.name)}</h2>
              <p className="mt-1 text-center text-small font-semibold text-primary">{t(c.identityCard.role)}</p>
              <div className="mt-5 border-t border-border pt-4 text-center font-mono text-micro text-muted-foreground" dir="ltr">ARABIC-FIRST AI · FULL-STACK</div>
            </div>
            <div className="glass absolute inset-0 overflow-hidden rounded-[2rem] p-5 text-center" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <div className="font-mono text-micro text-primary" dir="ltr">SCAN TO CONNECT</div>
              {qr && <img src={qr} alt={t(ui.lanyardQrAlt)} className="mx-auto mt-4 w-36 rounded-xl bg-foreground p-2" />}
              <h2 className="mt-4 text-title font-bold">{t(c.profile.name)}</h2>
              <p className="mt-1 text-small text-primary">{t(c.identityCard.role)}</p>
              <div className="mt-5 space-y-2 text-start text-micro" dir="ltr">
                <div className="flex items-center gap-2"><Github className="h-4 w-4 text-primary" /><span className="break-all">{c.profile.github.replace("https://", "")}</span></div>
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /><span className="break-all">{c.profile.email}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <LanyardControls flipped={flipped} onFlip={() => setFlipped((value) => !value)} />
    </div>
  );
}

function LanyardControls({ flipped, onFlip }: { flipped: boolean; onFlip: () => void }) {
  const { t } = useLang();
  return (
    <div className="absolute bottom-6 start-1/2 z-10 translate-x-[7rem] rtl:-translate-x-[7rem]">
      <Button type="button" variant="glass" size="icon" onClick={onFlip} className="h-10 w-10 rounded-xl" title={t(flipped ? ui.lanyardShowFront : ui.lanyardShowBack)} aria-label={t(flipped ? ui.lanyardShowFront : ui.lanyardShowBack)}>
        <Rotate3D />
      </Button>
    </div>
  );
}

function InteractiveIdentityCard() {
  const c = useContent();
  const { lang, t } = useLang();
  const [flipped, setFlipped] = useState(false);
  return (
    <LanyardScene c={c} lang={lang} flipped={flipped} flipLabel={t(flipped ? ui.lanyardShowFront : ui.lanyardShowBack)} onFlip={() => setFlipped((value) => !value)} />
  );
}

export default function IdentityLanyard() {
  const [capabilities, setCapabilities] = useState<LanyardCapabilities | null>(null);
  const { t } = useLang();
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCapabilities(detectCapabilities());
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (!capabilities) return <div className="mx-auto h-[22rem] max-w-[16rem] sm:h-[26rem] animate-pulse rounded-[2rem] border border-border bg-card/40" aria-label={t(ui.lanyardLoading)} />;
  if (shouldUseStaticLanyard(capabilities)) return <StaticIdentityCard reducedMotion={capabilities.reducedMotion} />;
  const staticFallback = <StaticIdentityCard reducedMotion />;
  return (
    <SceneBoundary fallback={staticFallback}>
      <Suspense fallback={<div className="mx-auto h-[22rem] max-w-[16rem] sm:h-[26rem] animate-pulse rounded-[2rem] border border-border bg-card/40" aria-label={t(ui.lanyardLoading)} />}>
        <InteractiveIdentityCard />
      </Suspense>
    </SceneBoundary>
  );
}
