import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Canvas, extend, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Html, Lightformer, RoundedBox } from "@react-three/drei";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint, type RapierRigidBody } from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import { Rotate3D } from "lucide-react";
import * as THREE from "three";
import { defaultContent, type SiteContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { portraitSvg } from "@/lib/placeholders";
import { buildBandTexture, buildCardTextures, disposeCardTextures } from "./cardTexture";
import { lanyardDpr } from "./lanyardMode";

extend({ MeshLineGeometry, MeshLineMaterial });

type Textures = Awaited<ReturnType<typeof buildCardTextures>>;
/** Hero geometry measured in CSS pixels, converted to world units inside the scene. */
type Layout = { width: number; height: number; slotX: number; slotTop: number; ppu: number };

const CAMERA_Z = 13;
const CARD_W = 1.6;
const CARD_H = 2.25;
const CLIP_Y = CARD_H / 2 + 0.16;

function colorFromToken(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Color(fallback);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const pixel = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color((pixel[0] ?? 20) / 255, (pixel[1] ?? 27) / 255, (pixel[2] ?? 42) / 255);
}

function useCardTextures(c: SiteContent, lang: Lang) {
  const [textures, setTextures] = useState<Textures | null>(null);
  const current = useRef<Textures | null>(null);
  const portrait = c.media.heroPortrait || defaultContent.media.heroPortrait;
  const fallback = portraitSvg(c.profile.initials);
  useEffect(() => {
    let active = true;
    void buildCardTextures(c, lang, portrait, fallback).then((next) => {
      if (!active) { disposeCardTextures(next); return; }
      const previous = current.current;
      current.current = next;
      setTextures(next);
      if (previous) disposeCardTextures(previous);
    }).catch(() => { if (active) setTextures(null); });
    return () => { active = false; };
  }, [c, lang, portrait, fallback]);
  useEffect(() => () => { if (current.current) disposeCardTextures(current.current); }, []);
  return textures;
}

/** Keeps world units at a fixed pixel size so the card is the same size on every screen. */
function CameraFit({ layout }: { layout: Layout }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useEffect(() => {
    const visible = layout.height / layout.ppu;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(visible / 2 / CAMERA_Z));
    camera.updateProjectionMatrix();
  }, [camera, layout]);
  return null;
}

type BandProps = {
  c: SiteContent; lang: Lang; layout: Layout; flipped: boolean; flipLabel: string;
  onFlip: () => void; onReady: () => void; dragging: React.MutableRefObject<boolean>;
};

function Band({ c, lang, layout, flipped, flipLabel, onFlip, onReady, dragging }: BandProps) {
  const textures = useCardTextures(c, lang);
  const bandTexture = useMemo(() => buildBandTexture(c, lang), [c, lang]);
  useEffect(() => () => bandTexture.dispose(), [bandTexture]);
  const band = useRef<THREE.Mesh<MeshLineGeometry, MeshLineMaterial>>(null);
  const fixed = useRef<RapierRigidBody>(null!);
  const j1 = useRef<RapierRigidBody>(null!);
  const j2 = useRef<RapierRigidBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);
  const flipGroup = useRef<THREE.Group>(null);
  const lerped = useRef(new Map<RapierRigidBody, THREE.Vector3>());
  const readyRef = useRef(false);
  const [dragged, setDragged] = useState<THREE.Vector3 | null>(null);
  const tap = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null);
  const v = useMemo(() => ({ vec: new THREE.Vector3(), dir: new THREE.Vector3(), ang: new THREE.Vector3(), rot: new THREE.Vector3() }), []);
  const [curve] = useState(() => {
    const k = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
    k.curveType = "chordal";
    return k;
  });
  const colors = useMemo(() => ({
    card: colorFromToken("--card", "#141b2a"),
    primary: colorFromToken("--primary", c.theme.primary),
    accent: colorFromToken("--accent", c.theme.accent),
  }), [c.theme.primary, c.theme.accent, c.theme.preset]);

  const anchor = useMemo(() => {
    const x = (layout.slotX - layout.width / 2) / layout.ppu;
    const y = layout.height / 2 / layout.ppu + 0.4;
    const cardTop = (layout.height / 2 - layout.slotTop) / layout.ppu;
    const seg = Math.max(0.12, (y - cardTop - (CLIP_Y - CARD_H / 2)) / 3);
    return { x, y, seg };
  }, [layout]);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], anchor.seg]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], anchor.seg]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], anchor.seg]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, CLIP_Y, 0]]);

  useEffect(() => {
    if (!dragged) return;
    const end = (event: PointerEvent) => {
      const start = tap.current;
      if (start && !start.moved && performance.now() - start.t < 450) onFlip();
      tap.current = null;
      dragging.current = false;
      setDragged(null);
      document.body.style.cursor = "";
      void event;
    };
    const move = (event: PointerEvent) => {
      const start = tap.current;
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) start.moved = true;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); };
  }, [dragged, onFlip, dragging]);

  useFrame((state, delta) => {
    const bodies = [fixed.current, j1.current, j2.current, j3.current, card.current];
    if (dragged && card.current) {
      v.vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      v.dir.copy(v.vec).sub(state.camera.position).normalize();
      v.vec.add(v.dir.multiplyScalar(state.camera.position.length()));
      bodies.forEach((b) => b?.wakeUp());
      card.current.setNextKinematicTranslation({ x: v.vec.x - dragged.x, y: v.vec.y - dragged.y, z: v.vec.z - dragged.z });
    }
    const [f, a, b, d, k] = bodies;
    if (!f || !a || !b || !d || !k) return;
    for (const body of [a, b]) {
      let point = lerped.current.get(body);
      if (!point) { point = new THREE.Vector3().copy(body.translation()); lerped.current.set(body, point); }
      const distance = Math.max(0.1, Math.min(1, point.distanceTo(body.translation())));
      point.lerp(body.translation(), Math.min(1, delta * (10 + distance * 40)));
    }
    const pa = lerped.current.get(a);
    const pb = lerped.current.get(b);
    if (!pa || !pb) return;
    curve.points[0]?.copy(d.translation());
    curve.points[1]?.copy(pb);
    curve.points[2]?.copy(pa);
    curve.points[3]?.copy(f.translation());
    band.current?.geometry.setPoints(curve.getPoints(40));
    v.ang.copy(k.angvel());
    v.rot.copy(k.rotation());
    k.setAngvel({ x: v.ang.x, y: v.ang.y - v.rot.y * 0.25, z: v.ang.z }, true);
    if (flipGroup.current) {
      flipGroup.current.rotation.y = THREE.MathUtils.damp(flipGroup.current.rotation.y, flipped ? Math.PI : 0, 9, delta);
    }
    if (textures && !readyRef.current) { readyRef.current = true; onReady(); }
  });

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.nativeEvent.button !== 0 || !card.current) return;
    event.stopPropagation();
    dragging.current = true;
    tap.current = { x: event.nativeEvent.clientX, y: event.nativeEvent.clientY, t: performance.now(), moved: false };
    document.body.style.cursor = "grabbing";
    setDragged(new THREE.Vector3().copy(event.point).sub(v.vec.copy(card.current.translation())));
  };

  const segment = { type: "dynamic" as const, canSleep: true, colliders: false as const, angularDamping: 2, linearDamping: 2 };
  const s = anchor.seg;
  return (
    <>
      <group position={[anchor.x, anchor.y, 0]}>
        <RigidBody ref={fixed} {...segment} type="fixed" />
        <RigidBody position={[s * 0.6, -s, 0]} ref={j1} {...segment}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[s * 1.2, -s * 2, 0]} ref={j2} {...segment}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[s * 1.8, -s * 3, 0]} ref={j3} {...segment}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[s * 2.2, -s * 3 - CLIP_Y, 0]} ref={card} {...segment} type={dragged ? "kinematicPosition" : "dynamic"}>
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.02]} />
          <group
            onPointerDown={onPointerDown}
            onPointerOver={() => { if (!dragging.current) document.body.style.cursor = "grab"; }}
            onPointerOut={() => { if (!dragging.current) document.body.style.cursor = ""; }}
          >
            <group ref={flipGroup}>
              <RoundedBox args={[CARD_W, CARD_H, 0.04]} radius={0.07} smoothness={4}>
                <meshPhysicalMaterial color={colors.card} metalness={0.35} roughness={0.3} clearcoat={1} clearcoatRoughness={0.15} />
              </RoundedBox>
              {textures && (
                <>
                  <mesh position={[0, 0, 0.0215]}>
                    <planeGeometry args={[CARD_W - 0.02, CARD_H - 0.02]} />
                    <meshBasicMaterial map={textures.front} transparent toneMapped={false} />
                  </mesh>
                  <mesh position={[0, 0, -0.0215]} rotation-y={Math.PI}>
                    <planeGeometry args={[CARD_W - 0.02, CARD_H - 0.02]} />
                    <meshBasicMaterial map={textures.back} transparent toneMapped={false} />
                  </mesh>
                </>
              )}
            </group>
            <mesh position={[0, CLIP_Y - 0.08, 0]}>
              <boxGeometry args={[0.34, 0.16, 0.08]} />
              <meshStandardMaterial color={colors.primary} metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
          <Html position={[CARD_W / 2 - 0.02, -CARD_H / 2 + 0.02, 0.05]} center zIndexRange={[25, 21]}>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onFlip}
              aria-label={flipLabel}
              title={flipLabel}
              className="glass-control-primary pointer-events-auto grid h-10 w-10 place-items-center rounded-xl shadow-glow transition active:scale-95"
            >
              <Rotate3D className="h-4 w-4" />
            </button>
          </Html>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial color="white" resolution={new THREE.Vector2(layout.width, layout.height)} useMap={1} map={bandTexture} repeat={new THREE.Vector2(-3, 1)} lineWidth={0.34} />
      </mesh>
    </>
  );
}

type SceneProps = { c: SiteContent; lang: Lang; flipped: boolean; flipLabel: string; onFlip: () => void };

export default function LanyardScene({ c, lang, flipped, flipLabel, onFlip }: SceneProps) {
  const slot = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [host, setHost] = useState<{ layer: HTMLElement; source: HTMLElement } | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const hints = navigator as Navigator & { deviceMemory?: number };
    setDpr(lanyardDpr({ ...(hints.deviceMemory !== undefined ? { deviceMemory: hints.deviceMemory } : {}), hardwareConcurrency: navigator.hardwareConcurrency }, window.devicePixelRatio || 1));
    const hero = slot.current?.closest<HTMLElement>("[data-hero]");
    const layer = hero?.querySelector<HTMLElement>("[data-lanyard-layer]");
    if (!hero || !layer || !slot.current) return;
    setHost({ layer, source: hero });
    const slotEl = slot.current;
    const measure = () => {
      const l = layer.getBoundingClientRect();
      const r = slotEl.getBoundingClientRect();
      const ppu = l.width < 640 ? 100 : l.width < 1024 ? 112 : 128;
      setLayout({ width: Math.round(l.width), height: Math.round(l.height), slotX: Math.round(r.left - l.left + r.width / 2), slotTop: Math.round(r.top - l.top + 8), ppu });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(layer);
    resize.observe(slotEl);
    // Block page scroll only while a finger is holding the card.
    const touchMove = (event: TouchEvent) => { if (dragging.current) event.preventDefault(); };
    hero.addEventListener("touchmove", touchMove, { passive: false });
    let intersecting = true;
    const update = () => setActive(intersecting && document.visibilityState !== "hidden");
    const io = new IntersectionObserver(([entry]) => { intersecting = entry?.isIntersecting === true; update(); });
    io.observe(hero);
    document.addEventListener("visibilitychange", update);
    return () => {
      resize.disconnect(); io.disconnect();
      hero.removeEventListener("touchmove", touchMove);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const light = useMemo(() => ({ primary: colorFromToken("--primary", c.theme.primary), accent: colorFromToken("--accent", c.theme.accent) }), [c.theme.primary, c.theme.accent, c.theme.preset]);
  const layoutKey = layout ? `${layout.width}x${layout.height}:${layout.slotX}:${layout.slotTop}` : "";
  return (
    <div ref={slot} data-scene-ready={ready ? "true" : undefined} data-lanyard-mode="interactive" data-frame-loop={active ? "always" : "never"} data-dpr={dpr} data-flipped={flipped} className="h-[22rem] w-full sm:h-[26rem]" role="group" aria-label={lang === "ar" ? "بطاقة هوية تفاعلية ثلاثية الأبعاد" : "Interactive 3D identity card"}>
      {host && layout && createPortal(
        <Canvas
          dpr={dpr}
          frameloop={active ? "always" : "never"}
          eventSource={host.source}
          camera={{ position: [0, 0, CAMERA_Z], fov: 25, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl, setEvents }) => {
            gl.setClearColor(0x000000, 0);
            setEvents({
              compute: (event, state) => {
                const rect = state.gl.domElement.getBoundingClientRect();
                state.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
                state.raycaster.setFromCamera(state.pointer, state.camera);
              },
            });
          }}
          style={{ pointerEvents: "none" }}
        >
          <CameraFit layout={layout} />
          <ambientLight intensity={Math.PI / 2} />
          <Physics key={layoutKey} interpolate gravity={[0, -40, 0]} timeStep={1 / 60} paused={!active}>
            <Band c={c} lang={lang} layout={layout} flipped={flipped} flipLabel={flipLabel} onFlip={onFlip} onReady={() => setReady(true)} dragging={dragging} />
          </Physics>
          <Environment resolution={64}>
            <Lightformer intensity={2} position={[0, 5, 3]} scale={[10, 6, 1]} />
            <Lightformer intensity={1.4} color={light.primary} position={[-5, 0, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
            <Lightformer intensity={1.2} color={light.accent} position={[5, -1, 3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
          </Environment>
        </Canvas>,
        host.layer,
      )}
    </div>
  );
}
