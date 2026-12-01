// Deterministic SVG placeholders (no randomness: safe for SSR/Workers).
const enc = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
const HUES = [195, 160, 265, 30, 330, 215];

function pal(i: number) {
  const h = HUES[i % HUES.length] ?? 195;
  return { a: `hsl(${h} 85% 60%)`, b: `hsl(${(h + 50) % 360} 75% 55%)`, bg: `hsl(${h} 35% 8%)`, line: `hsl(${h} 40% 22%)` };
}
const grid = (c: string) => `<defs><pattern id="g" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${c}" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#g)"/>`;

export function portraitSvg(initials = "MH", variant: "square" | "tall" = "square") {
  const w = 600, h = variant === "tall" ? 800 : 600;
  const cx = w / 2, cy = h * 0.42;
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#34d399"/></linearGradient><radialGradient id="r" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#0e2a3a"/><stop offset="1" stop-color="#070b14"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>${grid("#12324a").replace('id="g"', 'id="g"')}<circle cx="${cx}" cy="${cy}" r="${w * 0.17}" fill="none" stroke="url(#k)" stroke-width="3"/><path d="M${cx - w * 0.33} ${h} C ${cx - w * 0.3} ${cy + w * 0.25}, ${cx + w * 0.3} ${cy + w * 0.25}, ${cx + w * 0.33} ${h}" fill="none" stroke="url(#k)" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${w * 0.26}" fill="none" stroke="#22d3ee" stroke-opacity=".18" stroke-dasharray="4 10"/><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-family="monospace" font-weight="700" font-size="54" fill="url(#k)">${initials}</text></svg>`);
}

export type ShotKind = "ui" | "arch" | "output";
export function projectShot(name: string, i: number, kind: ShotKind = "ui") {
  const p = pal(i);
  const W = 800, H = 500;
  const label = name.replace(/[<&>]/g, "");
  let body = "";
  if (kind === "ui") {
    body = `<rect x="60" y="50" width="680" height="400" rx="16" fill="#0b1220" stroke="${p.line}"/><rect x="60" y="50" width="680" height="40" rx="16" fill="${p.line}"/><circle cx="88" cy="70" r="6" fill="${p.a}"/><circle cx="108" cy="70" r="6" fill="${p.b}"/><circle cx="128" cy="70" r="6" fill="#64748b"/><rect x="90" y="120" width="180" height="300" rx="10" fill="${p.line}" opacity=".6"/><rect x="290" y="120" width="420" height="120" rx="10" fill="url(#k)" opacity=".85"/><rect x="290" y="260" width="200" height="160" rx="10" fill="${p.line}"/><rect x="510" y="260" width="200" height="160" rx="10" fill="${p.line}"/><text x="310" y="190" font-family="sans-serif" font-weight="700" font-size="30" fill="#0b1220">${label}</text>`;
  } else if (kind === "arch") {
    const box = (x: number, t: string) => `<rect x="${x}" y="200" width="140" height="90" rx="12" fill="#0b1220" stroke="${p.a}" stroke-width="2"/><text x="${x + 70}" y="252" text-anchor="middle" font-family="monospace" font-size="16" fill="${p.a}">${t}</text>`;
    body = `${box(50, "INPUT")}${box(240, "PREPROC")}${box(430, "MODEL")}${box(620, "OUTPUT")}<path d="M190 245H240M380 245H430M570 245H620" stroke="${p.b}" stroke-width="3" marker-end="url(#m)"/><text x="400" y="120" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="28" fill="#e2e8f0">${label}</text><text x="400" y="380" text-anchor="middle" font-family="monospace" font-size="14" fill="#64748b">architecture · data flow</text>`;
  } else {
    body = `<rect x="80" y="60" width="640" height="380" rx="14" fill="#05080f" stroke="${p.line}"/>${[0, 1, 2, 3, 4, 5, 6].map((k) => `<rect x="110" y="${110 + k * 40}" width="${[420, 300, 520, 260, 460, 340, 200][k]}" height="12" rx="6" fill="${k % 3 === 0 ? p.a : k % 3 === 1 ? "#334155" : p.b}" opacity=".8"/>`).join("")}<text x="110" y="95" font-family="monospace" font-size="15" fill="${p.a}">$ ${label.toLowerCase().slice(0, 28)} --run</text>`;
  }
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient><marker id="m" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${p.b}"/></marker><pattern id="g" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${p.line}" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="${p.bg}"/><rect width="100%" height="100%" fill="url(#g)" opacity=".6"/>${body}</svg>`);
}
