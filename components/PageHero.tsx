"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import HeroDevice, { type HeroStage } from "@/components/three/HeroDevice";
import type { Locale } from "@/lib/locale";

type PageHeroProps = {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  /** Cover visual. When set, it is shown as a 3D card that settles flat on scroll. */
  image?: string;
  imageAlt?: string;
  priority?: boolean;
  tags?: string[];
  /** Optional pill shown above the eyebrow (e.g. "Concept redesign"). */
  badge?: string;
  /** Without an image, the home-story 3D device sits on the right at this stage. */
  stage?: HeroStage;
  locale: Locale;
  /** Extra content under the subtitle (buttons, links). */
  children?: React.ReactNode;
};

const ease = [0.22, 1, 0.36, 1] as const;

function Cover({ src, alt, priority }: { src: string; alt: string; priority: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);

  return (
    <div ref={ref} className="mx-auto mt-14 w-full max-w-6xl" style={{ perspective: 1600 }}>
      <motion.div
        style={reduce ? undefined : { rotateX, scale, y, transformOrigin: "50% 100%" }}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border border-black/5 bg-surface-sunken shadow-[0_50px_100px_-50px_rgba(95,20,171,0.45)] sm:aspect-[16/9]"
      >
        <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 1152px) 100vw, 1152px" className="object-cover" />
      </motion.div>
    </div>
  );
}

/**
 * Light page header shared by secondary pages and case studies, in the same
 * visual language as the home scroll story.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt = "",
  priority = false,
  tags,
  badge,
  stage = "product",
  locale,
  children,
}: PageHeroProps) {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease },
        };

  return (
    <section
      className={`relative w-full overflow-hidden bg-surface px-6 pt-36 ${
        image ? "pb-12" : "pb-16 md:min-h-[30rem] md:pb-20"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_78%_40%,rgba(128,33,232,0.09),transparent_70%)]"
      />
      {!image && <HeroDevice stage={stage} locale={locale} />}

      <div className="relative mx-auto w-full max-w-6xl">
        <motion.div className="max-w-2xl" {...rise(0)}>
          {badge && (
            <span className="mb-5 flex w-fit rounded-full border border-brand/20 bg-brand-tint px-4 py-1.5 text-xs font-semibold text-brand-strong">
              {badge}
            </span>
          )}
          <p className="section-tag">{eyebrow}</p>
          <h1 className="text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-ink text-balance md:text-6xl">
            {title}
          </h1>
        </motion.div>
        {(subtitle || tags?.length || children) && (
          <motion.div className="max-w-xl" {...rise(0.12)}>
            {subtitle && <p className="mt-5 text-lg leading-relaxed text-ink-muted">{subtitle}</p>}
            {tags && tags.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-line bg-white/80 px-3.5 py-1.5 text-xs font-medium text-ink backdrop-blur-sm"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {children && <div className="mt-6">{children}</div>}
          </motion.div>
        )}
      </div>

      {image && <Cover src={image} alt={imageAlt} priority={priority} />}
    </section>
  );
}
