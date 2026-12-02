"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import type { Locale } from "@/lib/locale";
import { buildCards, researchCards, screenLayers, shadowTexture } from "@/components/three/textures";

/*
 * One phone, four moments of a product designer/developer's process:
 *   0 · the shipped app
 *   1 · Understand — UX research artefacts gather around it
 *   2 · Design — the screen explodes into its layers (grid, wireframe, components, content)
 *   3 · Build — layers snap back together, next to the component's code and a green build
 */

const SCREEN_W = 1.44;
const SCREEN_H = 3.12;
const BODY_W = 1.56;
const BODY_H = 3.24;

type Pose = { x: number; y: number; z: number; rx: number; ry: number; s: number };
const POSES: Pose[] = [
  { x: 0, y: 0, z: 0, rx: 0.06, ry: -0.38, s: 1 },
  { x: -0.2, y: 0, z: -0.35, rx: 0.04, ry: -0.12, s: 0.9 },
  { x: -0.55, y: -0.05, z: 0, rx: 0.3, ry: 0.68, s: 0.9 },
  { x: -0.55, y: 0, z: 0, rx: 0.05, ry: 0.3, s: 0.95 },
];

type Floating = {
  key: string;
  w: number;
  aspect: number; // h / w of the texture
  pos: [number, number, number];
  rz: number;
};
const RESEARCH: Floating[] = [
  { key: "persona", w: 1.6, aspect: 380 / 640, pos: [1.25, 1.05, 0.3], rz: 0.02 },
  { key: "stickyA", w: 0.82, aspect: 1, pos: [-1.05, 0.9, 0.5], rz: 0.07 },
  { key: "chart", w: 1.45, aspect: 380 / 600, pos: [1.4, -0.1, 0.45], rz: -0.02 },
  { key: "stickyB", w: 0.82, aspect: 1, pos: [-0.98, -0.7, 0.55], rz: -0.06 },
  { key: "journey", w: 1.6, aspect: 260 / 660, pos: [1.0, -1.2, 0.6], rz: 0.01 },
];
const BUILD: Floating[] = [
  { key: "code", w: 2.1, aspect: 600 / 940, pos: [1.0, 0.35, 0.3], rz: 0 },
  { key: "build", w: 1.05, aspect: 140 / 520, pos: [1.2, -0.75, 0.55], rz: 0 },
];

const tri = (x: number, a: number, b: number, c: number) =>
  x <= a || x >= c ? 0 : x < b ? (x - a) / (b - a) : (c - x) / (c - b);
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function poseAt(s: number): Pose {
  const i = Math.min(POSES.length - 2, Math.max(0, Math.floor(s)));
  const f = smooth(clamp01(s - i));
  const a = POSES[i];
  const b = POSES[i + 1];
  return {
    x: lerp(a.x, b.x, f),
    y: lerp(a.y, b.y, f),
    z: lerp(a.z, b.z, f),
    rx: lerp(a.rx, b.rx, f),
    ry: lerp(a.ry, b.ry, f),
    s: lerp(a.s, b.s, f),
  };
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/*
 * Drawing ~15 canvas textures is the expensive part (hundreds of ms on a
 * mid-range laptop). Draw them once per locale and reuse them on every page
 * that mounts the scene; unmounting only frees their GPU copy.
 */
type TextureSet = {
  screen: ReturnType<typeof screenLayers>;
  research: ReturnType<typeof researchCards>;
  build: ReturnType<typeof buildCards>;
  shadow: THREE.Texture;
};
const textureCache = new Map<Locale, TextureSet>();
function getTextures(locale: Locale): TextureSet {
  let set = textureCache.get(locale);
  if (!set) {
    set = {
      screen: screenLayers(locale),
      research: researchCards(locale),
      build: buildCards(locale),
      shadow: shadowTexture(),
    };
    textureCache.set(locale, set);
  }
  return set;
}

const flatMat = (map: THREE.Texture) =>
  new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });

export type SceneLayout = "story" | "hero";

function Device({
  progress,
  compact,
  animate,
  layout,
  locale,
}: {
  progress: MotionValue<number>;
  compact: boolean;
  animate: boolean;
  layout: SceneLayout;
  locale: Locale;
}) {
  const root = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Mesh | null)[]>([]);
  const researchRefs = useRef<(THREE.Mesh | null)[]>([]);
  const buildRefs = useRef<(THREE.Mesh | null)[]>([]);
  const shadowRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const assets = useMemo(() => {
    const { screen, research, build, shadow } = getTextures(locale);

    const body = new THREE.ExtrudeGeometry(roundedRect(BODY_W, BODY_H, 0.26), {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 16,
    });
    body.center();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: "#1b1b22",
      metalness: 0.55,
      roughness: 0.32,
      transparent: true,
    });

    const plane = new THREE.PlaneGeometry(1, 1);
    // bottom → top: base, grid, wireframe, components, content
    const layers = [screen.base, screen.grid, screen.wire, screen.components, screen.content].map(flatMat);
    const researchMats = RESEARCH.map((c) => flatMat(research[c.key as keyof typeof research]));
    const buildMats = BUILD.map((c) => flatMat(build[c.key as keyof typeof build]));
    const shadowMat = flatMat(shadow);

    return { body, bodyMat, plane, layers, researchMats, buildMats, shadowMat };
  }, [locale]);

  useEffect(
    () => () => {
      assets.body.dispose();
      assets.plane.dispose();
      assets.bodyMat.dispose();
      // Frees GPU memory only — the cached canvases are re-uploaded on next mount
      [...assets.layers, ...assets.researchMats, ...assets.buildMats, assets.shadowMat].forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
    [assets]
  );

  useFrame((state, delta) => {
    const r = root.current;
    const p = phone.current;
    if (!r || !p) return;
    const s = clamp01(progress.get()) * 3;
    const t = animate ? state.clock.elapsedTime : 0;
    const k = 1 - Math.exp(-delta * 5);

    // Stage weights
    const explode = smooth(tri(s, 1.15, 2, 2.75));
    const research = smooth(tri(s, 0.2, 1, 1.75));
    const build = smooth(clamp01((s - 2.25) / 0.6));
    // On phones the home hero text sits over the device: keep it in the background there
    const fade = compact && layout === "story" ? smooth(clamp01((s - 0.3) / 0.5)) : 1;

    // Phone pose
    const pose = poseAt(s);
    p.position.set(pose.x, pose.y + Math.sin(t * 0.9) * 0.04, pose.z);
    p.rotation.set(pose.rx, pose.ry, 0);
    p.scale.setScalar(pose.s);
    assets.bodyMat.opacity = fade;

    // Screen layers lift off the glass in the Design stage
    layerRefs.current.forEach((m, i) => {
      if (!m) return;
      m.position.z = 0.082 + i * 0.002 + explode * i * 0.38;
      const mat = assets.layers[i];
      const designOnly = i === 1 || i === 2; // grid + wireframe only show while exploded
      mat.opacity = fade * (designOnly ? explode : 1);
      m.visible = mat.opacity > 0.01;
    });

    const place = (
      refs: (THREE.Mesh | null)[],
      items: Floating[],
      mats: THREE.MeshBasicMaterial[],
      w: number
    ) =>
      refs.forEach((m, i) => {
        if (!m) return;
        const c = items[i];
        const e = smooth(clamp01(w * 1.15 - i * 0.04));
        m.position.set(
          lerp(c.pos[0] * 1.8, c.pos[0], e),
          lerp(c.pos[1] * 1.8, c.pos[1], e) + Math.sin(t * 0.8 + i * 1.7) * 0.03,
          lerp(c.pos[2] - 1.5, c.pos[2], e)
        );
        m.rotation.z = c.rz;
        mats[i].opacity = fade * w;
        m.visible = mats[i].opacity > 0.01;
      });
    place(researchRefs.current, RESEARCH, assets.researchMats, research);
    place(buildRefs.current, BUILD, assets.buildMats, build);

    if (shadowRef.current) {
      shadowRef.current.position.x = pose.x;
      assets.shadowMat.opacity = fade * (1 - explode * 0.5);
    }

    // Layout: right column on desktop, top of the screen on phones
    const hero = layout === "hero";
    const targetX = compact ? -0.15 : viewport.width * (hero ? 0.25 : 0.18);
    const targetY = compact ? viewport.height * 0.2 : 0;
    const scale = compact
      ? Math.min(0.6, viewport.width / 5.2)
      : hero
        ? Math.min(0.68, viewport.height / 4.9)
        : 0.78;
    r.position.x += (targetX - r.position.x) * k;
    r.position.y += (targetY - r.position.y) * k;
    r.scale.setScalar(r.scale.x + (scale - r.scale.x) * k);

    // Gentle pointer parallax on the whole composition
    const px = animate ? state.pointer.x : 0;
    const py = animate ? state.pointer.y : 0;
    r.rotation.y += (px * 0.18 - r.rotation.y) * k;
    r.rotation.x += (-py * 0.12 - r.rotation.x) * k;
  });

  return (
    <group ref={root}>
      <mesh
        ref={shadowRef}
        geometry={assets.plane}
        material={assets.shadowMat}
        position={[0, -BODY_H / 2 - 0.12, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[2.2, 0.8, 1]}
      />
      <group ref={phone}>
        <mesh geometry={assets.body} material={assets.bodyMat} />
        {assets.layers.map((m, i) => (
          <mesh
            key={i}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            geometry={assets.plane}
            material={m}
            scale={[SCREEN_W, SCREEN_H, 1]}
            renderOrder={1 + i}
          />
        ))}
      </group>
      {RESEARCH.map((c, i) => (
        <mesh
          key={c.key}
          ref={(el) => {
            researchRefs.current[i] = el;
          }}
          geometry={assets.plane}
          material={assets.researchMats[i]}
          scale={[c.w, c.w * c.aspect, 1]}
          renderOrder={10 + i}
        />
      ))}
      {BUILD.map((c, i) => (
        <mesh
          key={c.key}
          ref={(el) => {
            buildRefs.current[i] = el;
          }}
          geometry={assets.plane}
          material={assets.buildMats[i]}
          scale={[c.w, c.w * c.aspect, 1]}
          renderOrder={20 + i}
        />
      ))}
    </group>
  );
}

export default function StoryScene({
  progress,
  active,
  compact,
  animate,
  locale,
  layout = "story",
}: {
  progress: MotionValue<number>;
  /** Pause rendering while off-screen. */
  active: boolean;
  /** Phone-sized layout: device at the top, behind the text. */
  compact: boolean;
  /** False when the user prefers reduced motion. */
  animate: boolean;
  locale: Locale;
  /** "story": home scroll story · "hero": page header accent on the right. */
  layout?: SceneLayout;
}) {
  // Build the scene once the browser is idle, so it never delays the page paint
  const [ready, setReady] = useState(() => textureCache.has(locale));
  useEffect(() => {
    if (ready) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 800 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(id);
  }, [ready]);

  if (!ready) return null;

  return (
    <Canvas
      aria-hidden="true"
      frameloop={active ? "always" : "never"}
      dpr={[1, compact ? 1.5 : 2]}
      camera={{ position: [0, 0, 5], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
      // Text layers sit above the canvas: listen on the page so pointer parallax still works
      eventSource={document.body}
      eventPrefix="client"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, -1, 2]} intensity={0.6} color="#c4a6ff" />
      <Device progress={progress} compact={compact} animate={animate} layout={layout} locale={locale} />
    </Canvas>
  );
}
