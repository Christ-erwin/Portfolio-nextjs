"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useMotionValue, useReducedMotion } from "framer-motion";
import type { Locale } from "@/lib/locale";

const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

/** One moment of the home story, frozen as a page-header visual. */
export type HeroStage = "product" | "research" | "layers" | "code";
const PROGRESS: Record<HeroStage, number> = { product: 0, research: 1 / 3, layers: 2 / 3, code: 1 };

/**
 * Decorative 3D device for page headers. Desktop only: on phones the header
 * text takes the full width, so WebGL isn't even downloaded there.
 */
export default function HeroDevice({ stage = "product", locale }: { stage?: HeroStage; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(PROGRESS[stage]);
  const reduce = useReducedMotion() ?? false;
  const [desktop, setDesktop] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    progress.set(PROGRESS[stage]);
  }, [stage, progress]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {desktop && (
        <StoryScene
          progress={progress}
          active={active}
          compact={false}
          animate={!reduce}
          locale={locale}
          layout="hero"
        />
      )}
    </div>
  );
}
