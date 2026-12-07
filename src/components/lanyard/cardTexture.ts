import * as THREE from "three";
import QRCode from "qrcode";
import type { Lang } from "@/lib/i18n";
import type { SiteContent } from "@/lib/content";

const WIDTH = 720;
const HEIGHT = 1020;
/** Supersample card art so text stays crisp on high-DPR phones. */
const SCALE = 2;

function roundedPath(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function token(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

async function loadImage(source: string, fallback: string): Promise<HTMLImageElement> {
  const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    if (/^https?:\/\//.test(src)) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
  try {
    return await load(source);
  } catch {
    return load(fallback);
  }
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.width, height / image.height);
  const destinationWidth = image.width * scale;
  const destinationHeight = image.height * scale;
  // Five-argument drawing also works for intrinsic-size SVG images in WebGL textures.
  ctx.drawImage(image, x + (width - destinationWidth) / 2, y + (height - destinationHeight) / 2, destinationWidth, destinationHeight);
}

function fittedFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startSize: number, weight: number, family: string) {
  let size = startSize;
  do {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  } while (size > 22);
}

function baseCanvas(primary: string, card: string, border: string) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * SCALE;
  canvas.height = HEIGHT * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  roundedPath(ctx, 8, 8, WIDTH - 16, HEIGHT - 16, 54);
  ctx.fillStyle = card;
  ctx.fill();
  ctx.save();
  roundedPath(ctx, 8, 8, WIDTH - 16, HEIGHT - 16, 54);
  ctx.clip();
  const glow = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  glow.addColorStop(0, primary);
  glow.addColorStop(0.42, "transparent");
  glow.addColorStop(1, primary);
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalAlpha = 0.055;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1;
  for (let x = 40; x < WIDTH; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke();
  }
  for (let y = 32; y < HEIGHT; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
  }
  ctx.restore();
  roundedPath(ctx, 8, 8, WIDTH - 16, HEIGHT - 16, 54);
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  ctx.stroke();
  return { canvas, ctx };
}

function holographicSheen(ctx: CanvasRenderingContext2D, primary: string, accent: string) {
  ctx.save();
  roundedPath(ctx, 8, 8, WIDTH - 16, HEIGHT - 16, 54);
  ctx.clip();
  ctx.translate(WIDTH * 0.55, HEIGHT * 0.4);
  ctx.rotate(-0.34);
  const sheen = ctx.createLinearGradient(-170, 0, 170, 0);
  sheen.addColorStop(0, "transparent");
  sheen.addColorStop(0.38, primary);
  sheen.addColorStop(0.52, accent);
  sheen.addColorStop(0.66, primary);
  sheen.addColorStop(1, "transparent");
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = sheen;
  ctx.fillRect(-190, -HEIGHT, 380, HEIGHT * 2);
  ctx.restore();
}

export async function buildCardTextures(c: SiteContent, lang: Lang, portraitSource: string, fallbackPortrait: string) {
  await document.fonts.ready;
  const primary = token("--primary", c.theme.primary);
  const accent = token("--accent", c.theme.accent);
  const card = token("--card", "#141b2a");
  const foreground = token("--foreground", "#edf2f7");
  const muted = token("--muted-foreground", "#a4adbd");
  const border = token("--border", "#344154");
  const fontFamily = token(lang === "ar" ? "--app-font-ar" : "--app-display", "sans-serif");
  const name = c.profile.name[lang] || c.profile.name.en;
  const role = c.identityCard.role[lang] || c.identityCard.role.en;
  const portrait = await loadImage(portraitSource, fallbackPortrait);

  const front = baseCanvas(primary, card, border);
  const f = front.ctx;
  f.fillStyle = primary;
  f.font = `600 22px ${fontFamily}`;
  f.textAlign = "left";
  f.fillText("MH / IDENTITY", 58, 82);
  f.fillStyle = muted;
  f.textAlign = "right";
  f.fillText("AI SYSTEMS · 2026", WIDTH - 58, 82);
  roundedPath(f, 108, 130, WIDTH - 216, 350, 36);
  f.save();
  f.clip();
  drawCover(f, portrait, 108, 130, WIDTH - 216, 350);
  f.restore();
  roundedPath(f, 108, 130, WIDTH - 216, 350, 36);
  f.strokeStyle = primary;
  f.lineWidth = 3;
  f.stroke();
  f.textAlign = "center";
  f.direction = lang === "ar" ? "rtl" : "ltr";
  f.fillStyle = foreground;
  fittedFont(f, name, WIDTH - 100, 58, 700, fontFamily);
  f.fillText(name, WIDTH / 2, 610);
  f.fillStyle = primary;
  fittedFont(f, role, WIDTH - 110, 32, 600, fontFamily);
  f.fillText(role, WIDTH / 2, 674);
  f.strokeStyle = border;
  f.lineWidth = 2;
  f.beginPath(); f.moveTo(80, 730); f.lineTo(WIDTH - 80, 730); f.stroke();
  f.direction = "ltr";
  f.fillStyle = muted;
  f.font = `500 20px ${fontFamily}`;
  f.fillText("ARABIC-FIRST AI  /  FULL-STACK SYSTEMS", WIDTH / 2, 790);
  f.fillStyle = accent;
  f.beginPath(); f.arc(WIDTH / 2, 858, 8, 0, Math.PI * 2); f.fill();
  f.fillStyle = foreground;
  f.font = `600 19px ${fontFamily}`;
  f.fillText("ENGINEERING INTELLIGENT SYSTEMS", WIDTH / 2, 910);
  holographicSheen(f, primary, accent);

  const back = baseCanvas(primary, card, border);
  const b = back.ctx;
  b.fillStyle = primary;
  b.font = `600 24px ${fontFamily}`;
  b.textAlign = "center";
  b.fillText("CONTACT / SCAN TO CONNECT", WIDTH / 2, 86);
  const qr = await QRCode.toCanvas(c.profile.github, { width: 620, margin: 2, errorCorrectionLevel: "M" });
  roundedPath(b, 181, 130, 358, 358, 32);
  b.fillStyle = "#ffffff";
  b.fill();
  b.drawImage(qr, 205, 154, 310, 310);
  b.direction = lang === "ar" ? "rtl" : "ltr";
  b.fillStyle = foreground;
  fittedFont(b, name, WIDTH - 100, 48, 700, fontFamily);
  b.fillText(name, WIDTH / 2, 585);
  b.fillStyle = primary;
  fittedFont(b, role, WIDTH - 110, 29, 600, fontFamily);
  b.fillText(role, WIDTH / 2, 642);
  b.direction = "ltr";
  b.textAlign = "left";
  b.fillStyle = muted;
  b.font = `500 22px ${fontFamily}`;
  b.fillText("GITHUB", 82, 735);
  b.fillText("EMAIL", 82, 825);
  b.fillStyle = foreground;
  fittedFont(b, c.profile.github.replace("https://", ""), WIDTH - 250, 25, 600, fontFamily);
  b.fillText(c.profile.github.replace("https://", ""), 82, 772);
  fittedFont(b, c.profile.email, WIDTH - 164, 25, 600, fontFamily);
  b.fillText(c.profile.email, 82, 862);
  b.textAlign = "center";
  b.fillStyle = muted;
  b.font = `500 18px ${fontFamily}`;
  b.fillText("MOHSEN HAROUN · PROFESSIONAL IDENTITY", WIDTH / 2, 944);
  holographicSheen(b, primary, accent);

  const toTexture = (canvas: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.needsUpdate = true;
    return texture;
  };
  return { front: toTexture(front.canvas), back: toTexture(back.canvas) };
}

export function disposeCardTextures(textures: { front: THREE.CanvasTexture; back: THREE.CanvasTexture }) {
  textures.front.dispose();
  textures.back.dispose();
}

/** Repeating strap texture carrying the owner's name. */
export function buildBandTexture(c: SiteContent, lang: Lang) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const primary = token("--primary", c.theme.primary);
  const bg = token("--card", "#141b2a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 1024, 8);
  ctx.fillRect(0, 120, 1024, 8);
  ctx.font = `700 54px ${token(lang === "ar" ? "--app-font-ar" : "--app-display", "sans-serif")}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = lang === "ar" ? "rtl" : "ltr";
  ctx.fillText(c.profile.name[lang] || c.profile.name.en, 300, 66);
  ctx.fillStyle = token("--accent", c.theme.accent);
  ctx.font = `600 34px ${token("--font-mono", "monospace")}`;
  ctx.direction = "ltr";
  ctx.fillText("◆ AI ENGINEER ◆", 780, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}
