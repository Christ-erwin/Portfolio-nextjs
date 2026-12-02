"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { projects, type Project } from "@/lib/projects";
import { pick, type Locale } from "@/lib/locale";

function useDesktop() {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return match;
}

function ProjectCard({
  project,
  locale,
  index,
  total,
  progress,
  stack,
}: {
  project: Project;
  locale: Locale;
  index: number;
  total: number;
  progress: MotionValue<number>;
  /** Desktop + motion allowed: cards pin and stack. */
  stack: boolean;
}) {
  const t = (b: { en: string; fr: string }) => pick(locale, b.en, b.fr);
  // Each card recedes slightly as the following ones slide over it
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.035]);
  const meta: [string, string][] = [
    [pick(locale, "Role", "Rôle"), t(project.role)],
    [pick(locale, "Timeline", "Durée"), t(project.timeline)],
    [pick(locale, "Platform", "Plateforme"), project.platform],
  ];

  return (
    <div
      className={stack ? "sticky" : undefined}
      style={stack ? { top: `calc(6.5rem + ${index * 14}px)` } : undefined}
    >
      <motion.article
        style={stack ? { scale, transformOrigin: "50% 0%" } : undefined}
        className="group relative grid overflow-hidden rounded-[32px] border border-line bg-surface shadow-[0_30px_70px_-45px_rgba(95,20,171,0.45)] lg:h-[min(78vh,620px)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
      >
        {/* Visual */}
        <div className="relative order-first aspect-[16/10] overflow-hidden bg-surface-sunken lg:order-last lg:m-3 lg:aspect-auto lg:rounded-[24px]">
          <Image
            src={project.cover}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 640px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none"
          />
        </div>

        {/* Story */}
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-ink-subtle">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <span className="rounded-full border border-brand/15 bg-brand-tint px-3 py-1 text-xs font-semibold text-brand-strong">
              {t(project.kind)}
            </span>
          </div>

          <div>
            <h3 className="text-3xl font-semibold tracking-tight text-ink md:text-5xl">{project.name}</h3>
            <p className="mt-2 text-base font-medium text-ink">{t(project.subtitle)}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted md:text-base">
              {t(project.description)}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-3">
            {meta.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">{k}</dt>
                <dd className="mt-1 text-sm font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
            <ul className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-muted">
                  {tag}
                </li>
              ))}
            </ul>
            <Link
              prefetch
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors after:absolute after:inset-0 after:content-[''] group-hover:bg-brand-strong"
            >
              {pick(locale, "View case study", "Voir l'étude de cas")}
              <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">— {project.name}</span>
            </Link>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function ProjectsGallery({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const desktop = useDesktop();
  const stack = desktop && !reduce;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section aria-labelledby="work-title" className="relative bg-surface-alt px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 md:mb-16">
          <div className="max-w-2xl">
            <p className="section-tag">{pick(locale, "Selected work", "Travaux sélectionnés")}</p>
            <h2 id="work-title" className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-5xl">
              {pick(locale, "From problem ", "Du problème ")}
              <span className="grad-text">{pick(locale, "to shipped product.", "au produit livré.")}</span>
            </h2>
            <p className="mt-4 text-ink-muted leading-relaxed">
              {pick(
                locale,
                "One client project and four self-initiated case studies — each one documents the problem, my role, the decisions and how I'd measure success.",
                "Un projet client et quatre études de cas auto-initiées — chacune documente le problème, mon rôle, les décisions et la façon dont je mesurerais le succès."
              )}
            </p>
          </div>
          <Link
            prefetch
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted transition-colors hover:text-ink"
          >
            {pick(locale, "View all projects", "Voir tous les projets")}
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div ref={ref} className="flex flex-col gap-6 lg:gap-[12vh]">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              locale={locale}
              index={i}
              total={projects.length}
              progress={scrollYProgress}
              stack={stack}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
