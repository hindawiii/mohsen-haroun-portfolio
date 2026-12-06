import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { defaultContent, type SiteContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { portraitSvg } from "@/lib/placeholders";
import { advanceRope, createRope, LANYARD_PHYSICS, ropeEnd, type Vec2 } from "./lanyardPhysics";
import { buildCardTextures, disposeCardTextures } from "./cardTexture";
import { lanyardDpr } from "./lanyardMode";

type Textures = Awaited<ReturnType<typeof buildCardTextures>>;

type DragState = {
  pointerId: number;
  clientX: number;
  clientY: number;
  startedAt: number;
  moved: boolean;
  world: Vec2;
  end: Vec2;
  rotationX: number;
  rotationY: number;
};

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
  useEffect(() => () => {
    if (current.current) disposeCardTextures(current.current);
  }, []);
  return textures;
}

function LanyardWorld({ c, lang, flipped, onFlip, onReady }: { c: SiteContent; lang: Lang; flipped: boolean; onFlip: () => void; onReady: () => void }) {
  const textures = useCardTextures(c, lang);
  const cardGroup = useRef<THREE.Group>(null);
  const visualGroup = useRef<THREE.Group>(null);
  const ropeMesh = useRef<THREE.InstancedMesh>(null);
  const rope = useMemo(createRope, []);
  const drag = useRef<DragState | null>(null);
  const dragTarget = useRef<Vec2 | null>(null);
  const dragRotation = useRef({ x: 0, y: 0 });
  const flipAngle = useRef(0);
  const ready = useRef(false);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const helpers = useMemo(() => ({
    matrix: new THREE.Matrix4(),
    midpoint: new THREE.Vector3(),
    direction: new THREE.Vector3(),
    quaternion: new THREE.Quaternion(),
    scale: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
  }), []);
  const colors = useMemo(() => ({
    card: colorFromToken("--card", "#141b2a"),
    primary: colorFromToken("--primary", c.theme.primary),
    accent: colorFromToken("--accent", c.theme.accent),
  }), [c.theme.primary, c.theme.accent, c.theme.preset]);

  useEffect(() => {
    ropeMesh.current?.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return () => { document.body.style.cursor = ""; };
  }, []);

  useFrame((_, frameDelta) => {
    const delta = Math.min(frameDelta, LANYARD_PHYSICS.maxFrameDelta);
    advanceRope(rope, delta, dragTarget.current);
    const points = rope.points;
    const end = points[points.length - 1];
    const beforeEnd = points[points.length - 2];
    if (!end || !beforeEnd) return;
    if (cardGroup.current) {
      cardGroup.current.position.set(end.x, end.y, 0);
      cardGroup.current.rotation.z = THREE.MathUtils.clamp(Math.atan2(end.x - beforeEnd.x, -(end.y - beforeEnd.y)) * 0.55, -0.35, 0.35);
    }
    if (visualGroup.current) {
      if (!drag.current) {
        dragRotation.current.x = THREE.MathUtils.damp(dragRotation.current.x, 0, 3.5, delta);
        dragRotation.current.y = THREE.MathUtils.damp(dragRotation.current.y, 0, 3.5, delta);
      }
      flipAngle.current = THREE.MathUtils.damp(flipAngle.current, flipped ? Math.PI : 0, 8, delta);
      visualGroup.current.rotation.set(dragRotation.current.x, flipAngle.current + dragRotation.current.y, 0);
    }
    if (ropeMesh.current) {
      for (let i = 0; i < points.length - 1; i += 1) {
        const a = points[i];
        const b = points[i + 1];
        if (!a || !b) continue;
        helpers.midpoint.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0);
        helpers.direction.set(b.x - a.x, b.y - a.y, 0);
        const length = helpers.direction.length();
        helpers.quaternion.setFromUnitVectors(helpers.up, helpers.direction.normalize());
        helpers.scale.set(1, length, 1);
        helpers.matrix.compose(helpers.midpoint, helpers.quaternion, helpers.scale);
        ropeMesh.current.setMatrixAt(i, helpers.matrix);
      }
      ropeMesh.current.instanceMatrix.needsUpdate = true;
    }
    if (textures && !ready.current) {
      ready.current = true;
      onReady();
    }
  });

  const worldPoint = (event: ThreeEvent<PointerEvent>) => {
    const output = new THREE.Vector3();
    return event.ray.intersectPlane(plane, output) ? { x: output.x, y: output.y } : null;
  };

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.nativeEvent.button !== 0) return;
    const world = worldPoint(event);
    if (!world) return;
    event.stopPropagation();
    (event.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(event.pointerId);
    const end = ropeEnd(rope);
    drag.current = {
      pointerId: event.pointerId,
      clientX: event.nativeEvent.clientX,
      clientY: event.nativeEvent.clientY,
      startedAt: performance.now(),
      moved: false,
      world,
      end,
      rotationX: dragRotation.current.x,
      rotationY: dragRotation.current.y,
    };
    dragTarget.current = end;
    event.nativeEvent.preventDefault();
  };

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const world = worldPoint(event);
    if (!world) return;
    event.stopPropagation();
    const dx = event.nativeEvent.clientX - active.clientX;
    const dy = event.nativeEvent.clientY - active.clientY;
    if (Math.hypot(dx, dy) > 5) active.moved = true;
    dragTarget.current = {
      x: THREE.MathUtils.clamp(active.end.x + world.x - active.world.x, -0.45, 0.45),
      y: active.end.y + world.y - active.world.y,
    };
    dragRotation.current.x = THREE.MathUtils.clamp(active.rotationX + dy * 0.006, -0.55, 0.55);
    dragRotation.current.y = THREE.MathUtils.clamp(active.rotationY + dx * 0.009, -1.15, 1.15);
  };

  const finishDrag = (event: ThreeEvent<PointerEvent>) => {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    event.stopPropagation();
    if (!active.moved && performance.now() - active.startedAt < 500) onFlip();
    drag.current = null;
    dragTarget.current = null;
    (event.target as unknown as { releasePointerCapture: (id: number) => void }).releasePointerCapture(event.pointerId);
  };

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 6]} intensity={2.1} color={colors.primary} />
      <directionalLight position={[-4, 0, 4]} intensity={1.2} color={colors.accent} />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 5, 2]} scale={[8, 8, 1]} />
        <Lightformer intensity={1.2} color={colors.primary} position={[-4, 1, 3]} rotation-y={Math.PI / 2} scale={[7, 2, 1]} />
        <Lightformer intensity={1} color={colors.accent} position={[4, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>

      <instancedMesh ref={ropeMesh} args={[undefined, undefined, LANYARD_PHYSICS.pointCount - 1]} frustumCulled={false}>
        <cylinderGeometry args={[0.026, 0.026, 1, 7]} />
        <meshStandardMaterial color={colors.primary} metalness={0.75} roughness={0.3} />
      </instancedMesh>
      <mesh position={[LANYARD_PHYSICS.anchor.x, LANYARD_PHYSICS.anchor.y + 0.03, 0]}>
        <torusGeometry args={[0.15, 0.045, 8, 28]} />
        <meshStandardMaterial color={colors.accent} metalness={0.9} roughness={0.2} />
      </mesh>

      <group
        ref={cardGroup}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = drag.current ? "grabbing" : "grab"; }}
        onPointerOut={() => { if (!drag.current) document.body.style.cursor = ""; }}
      >
        <group ref={visualGroup}>
          <RoundedBox args={[2.25, 3.3, 0.11]} radius={0.16} smoothness={4} position={[0, -1.66, 0]}>
            <meshPhysicalMaterial color={colors.card} metalness={0.42} roughness={0.2} clearcoat={1} clearcoatRoughness={0.14} iridescence={0.65} iridescenceIOR={1.35} />
          </RoundedBox>
          {textures && (
            <>
              <mesh position={[0, -1.66, 0.061]}>
                <planeGeometry args={[2.2, 3.25]} />
                <meshPhysicalMaterial map={textures.front} transparent roughness={0.22} metalness={0.18} clearcoat={1} clearcoatRoughness={0.12} iridescence={0.8} iridescenceIOR={1.3} />
              </mesh>
              <mesh position={[0, -1.66, -0.061]} rotation-y={Math.PI}>
                <planeGeometry args={[2.2, 3.25]} />
                <meshPhysicalMaterial map={textures.back} transparent roughness={0.22} metalness={0.18} clearcoat={1} clearcoatRoughness={0.12} iridescence={0.8} iridescenceIOR={1.3} />
              </mesh>
            </>
          )}
          <mesh position={[0, -0.16, 0.09]}>
            <torusGeometry args={[0.13, 0.035, 8, 24]} />
            <meshStandardMaterial color={colors.accent} metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, -0.01, 0]}>
            <boxGeometry args={[0.28, 0.17, 0.15]} />
            <meshStandardMaterial color={colors.primary} metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      </group>
    </>
  );
}

export default function LanyardScene({ c, lang, flipped, onFlip, children }: { c: SiteContent; lang: Lang; flipped: boolean; onFlip: () => void; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [dpr, setDpr] = useState(1);
  useEffect(() => {
    const hints = navigator as Navigator & { deviceMemory?: number };
    setDpr(lanyardDpr({ ...(hints.deviceMemory !== undefined ? { deviceMemory: hints.deviceMemory } : {}), hardwareConcurrency: navigator.hardwareConcurrency }, window.matchMedia("(pointer: coarse)").matches));
    const element = container.current;
    if (!element) return;
    let intersecting = true;
    const update = () => setActive(intersecting && document.visibilityState !== "hidden");
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry?.isIntersecting === true;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    update();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);
  return (
    <div ref={container} data-scene-ready={ready ? "true" : undefined} data-lanyard-mode="interactive" data-frame-loop={active ? "always" : "never"} data-dpr={dpr} data-flipped={flipped} className="relative mx-auto w-full max-w-[22rem]">
      <div className="h-[25rem] w-full sm:h-[28rem]" style={{ touchAction: "none" }} role="group" aria-label={lang === "ar" ? "بطاقة هوية تفاعلية ثلاثية الأبعاد" : "Interactive 3D identity card"}>
        <Canvas
          dpr={dpr}
          frameloop={active ? "always" : "never"}
          camera={{ position: [0, -0.1, 8.4], fov: 38, near: 0.1, far: 50 }}
          gl={{ antialias: false, alpha: true, powerPreference: "default" }}
          onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); gl.domElement.style.cursor = "grab"; }}
          onPointerMissed={() => { document.body.style.cursor = ""; }}
        >
          <LanyardWorld c={c} lang={lang} flipped={flipped} onFlip={onFlip} onReady={() => setReady(true)} />
        </Canvas>
      </div>
      {children}
    </div>
  );
}
