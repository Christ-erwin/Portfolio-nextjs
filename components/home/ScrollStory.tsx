"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { LuArrowDown, LuArrowRight, LuMapPin } from "react-icons/lu";
import { FcGoogle } from "react-icons/fc";
import { pick, type Locale } from "@/lib/locale";

// WebGL never renders on the server; the text below is fully SSR'd.
const StoryScene = dynamic(() => import("@/components/three/StoryScene"), {
  ssr: false,
});

const PHOTO_ID = "v1789246164/66F78270-AA55-4D3A-8BD9-2DCCA7288143_elif3h.png";
const AVATAR_PHOTO = `https://res.cloudinary.com/docanichi/image/upload/f_auto,q_auto,c_fill,g_face,w_256,h_256/${PHOTO_ID}`;

const STATS = [
  { value: "4+", en: "Years experience", fr: "Ans d'expérience" },
  { value: "10+", en: "Projects delivered", fr: "Projets livrés" },
  { value: "4", en: "Companies", fr: "Entreprises" },
];

type Chapter = {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  points: string[];
};

function chapters(locale: Locale): Chapter[] {
  return [
    {
      index: "01",
      eyebrow: pick(locale, "Understand", "Comprendre"),
      title: pick(
        locale,
        <>Every product starts <span className="grad-text">with a question.</span></>,
        <>Chaque produit commence <span className="grad-text">par une question.</span></>
      ),
      body: pick(
        locale,
        "Before any pixel, I gather signal: who uses it, what blocks them, what the business needs. Scattered data, turned into clear decisions.",
        "Avant le moindre pixel, je collecte les signaux : qui l'utilise, ce qui bloque, ce dont le business a besoin. Des données éparses, transformées en décisions claires."
      ),
      points: pick(
        locale,
        ["User interviews", "Competitive analysis", "Usability audits"],
        ["Interviews utilisateurs", "Analyse concurrentielle", "Audits d'utilisabilité"]
      ),
    },
    {
      index: "02",
      eyebrow: pick(locale, "Design", "Concevoir"),
      title: pick(
        locale,
        <>Structure <span className="grad-text">before surface.</span></>,
        <>La structure <span className="grad-text">avant la surface.</span></>
      ),
      body: pick(
        locale,
        "Flows and wireframes first, then high-fidelity UI built on a design system — so the product stays consistent as it grows.",
        "D'abord les parcours et les wireframes, puis une UI haute-fidélité bâtie sur un design system — pour que le produit reste cohérent en grandissant."
      ),
      points: pick(
        locale,
        ["Wireframes & flows", "Design systems", "Figma prototypes"],
        ["Wireframes & parcours", "Design systems", "Prototypes Figma"]
      ),
    },
    {
      index: "03",
      eyebrow: pick(locale, "Build", "Construire"),
      title: pick(
        locale,
        <>Design that <span className="grad-text">ships.</span></>,
        <>Un design qui <span className="grad-text">se livre.</span></>
      ),
      body: pick(
        locale,
        "I hand engineering teams work that builds without friction — because I'm an engineer too. Or I build it myself, end to end: interface, API and database.",
        "Je fournis aux équipes d'ingénierie un travail qui se construit sans friction — parce que je suis aussi développeur. Ou je le construis moi-même, de bout en bout : interface, API et base de données."
      ),
      points: ["React Native", "Next.js", "NestJS", "Supabase"],
    },
  ];
}

/** Opacity / lift for a chapter centered at `c` on the 0→1 story progress. */
function useChapterMotion(p: MotionValue<number>, c: number, first = false, last = false) {
  const w = 0.11;
  const opacity = useTransform(
    p,
    [c - 2 * w, c - w, c + w, c + 2 * w],
    [first ? 1 : 0, 1, 1, last ? 1 : 0]
  );
  const y = useTransform(p, [c - 2 * w, c, c + 2 * w], [first ? 0 : 40, 0, last ? 0 : -40]);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  return { opacity, y, visibility };
}

function Hero({ locale, p }: { locale: Locale; p: MotionValue<number> }) {
  const m = useChapterMotion(p, 0, true);
  return (
    <motion.div style={m} className="absolute inset-0 flex items-center pt-16">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="max-w-xl flex flex-col gap-6 [@media(max-height:820px)]:gap-4">
          {/* Identity: portrait + name + availability + certification */}
          <div className="flex items-center gap-4">
            <span className="relative flex-shrink-0 rounded-[24px] grad-bg p-[3px] shadow-[0_16px_40px_-16px_rgba(128,33,232,0.55)]">
              <span className="relative block h-[72px] w-[72px] overflow-hidden rounded-[21px] bg-surface-sunken md:h-[88px] md:w-[88px] md:[@media(max-height:820px)]:h-[72px] md:[@media(max-height:820px)]:w-[72px]">
                <Image
                  src={AVATAR_PHOTO}
                  alt={pick(locale, "Portrait of Christ Erwin Fram", "Portrait de Christ Erwin Fram")}
                  fill
                  priority
                  sizes="88px"
                  className="object-cover"
                />
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-[3px] border-surface bg-green-500"
              />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-lg font-semibold leading-tight text-ink">Christ Erwin Fram</p>
              <p className="flex items-center gap-2 text-sm font-medium text-ink-muted">
                <span className="h-2 w-2 rounded-full bg-green-500 motion-safe:animate-pulse" aria-hidden="true" />
                {pick(locale, "Available for remote work", "Disponible en remote")}
              </p>
              <Link
                href="/about"
                className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-ink-subtle transition-colors hover:text-ink"
              >
                <FcGoogle className="h-3.5 w-3.5" aria-hidden="true" />
                {pick(locale, "Google UX Design Certified", "Certifié Google UX Design")}
              </Link>
            </div>
          </div>

          <h1 className="text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-ink text-balance md:text-6xl md:[@media(max-height:820px)]:text-5xl">
            {pick(locale, "UI/UX Designer", "Designer UI/UX")}
            <span className="block grad-text pb-1">
              {pick(locale, "& Full-Stack Developer", "& Développeur Full-Stack")}
            </span>
          </h1>

          <p className="max-w-md text-lg leading-relaxed text-ink-muted [@media(max-height:820px)]:text-base">
            {pick(
              locale,
              "I design mobile and web products that are beautiful, usable and buildable — across fintech, telecom and consumer apps.",
              "Je conçois des produits mobiles et web beaux, utilisables et réalisables — dans la fintech, le télécom et le grand public."
            )}
          </p>

          <div className="flex items-center gap-2 text-sm font-medium text-ink-subtle">
            <LuMapPin className="h-4 w-4" aria-hidden="true" />
            <span>Abidjan, Côte d&apos;Ivoire</span>
            <span aria-hidden="true">·</span>
            <span>{pick(locale, "Remote worldwide", "Remote dans le monde")}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              prefetch
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full grad-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(128,33,232,0.6)] transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
            >
              {pick(locale, "View my work", "Voir mes projets")}
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              prefetch
              href="/contact"
              className="rounded-full border border-ink/15 bg-white/70 px-7 py-3.5 text-sm font-semibold text-ink backdrop-blur-sm transition-colors hover:bg-surface-alt"
            >
              {pick(locale, "Contact me", "Me contacter")}
            </Link>
          </div>

          <dl className="flex gap-8 border-t border-line pt-5">
            {STATS.map((s) => (
              <div key={s.value} className="flex flex-col-reverse">
                <dt className="mt-0.5 text-xs text-ink-subtle">{pick(locale, s.en, s.fr)}</dt>
                <dd className="text-2xl font-semibold text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </motion.div>
  );
}

function ChapterPanel({
  chapter,
  p,
  center,
  last,
}: {
  chapter: Chapter;
  p: MotionValue<number>;
  center: number;
  last: boolean;
}) {
  const m = useChapterMotion(p, center, false, last);
  return (
    <motion.div style={m} className="absolute inset-0 flex items-end pb-24 md:items-center md:pb-0">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="max-w-lg">
          <p className="section-tag">
            {chapter.index} — {chapter.eyebrow}
          </p>
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-5xl">
            {chapter.title}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-muted md:text-lg">{chapter.body}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {chapter.points.map((pt) => (
              <li
                key={pt}
                className="rounded-full border border-line bg-white/80 px-3.5 py-1.5 text-xs font-medium text-ink backdrop-blur-sm"
              >
                {pt}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

function ProgressRail({ p, labels }: { p: MotionValue<number>; labels: string[] }) {
  const height = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 flex-row-reverse items-stretch gap-3 xl:flex"
    >
      <ol className="flex flex-col justify-between py-1 text-left text-[11px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
        {labels.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ol>
      <div className="relative h-56 w-px bg-line">
        <motion.div style={{ height }} className="absolute left-0 top-0 w-px grad-bg" />
      </div>
    </div>
  );
}

function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

export default function ScrollStory({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const compact = useMediaQuery("(max-width: 767px)");
  const [active, setActive] = useState(true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const hintOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const list = chapters(locale);

  // Stop the render loop when the story is off-screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      aria-label={pick(locale, "Introduction and process", "Présentation et méthode")}
      className="relative h-[420vh] bg-surface"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Soft brand glow behind the object */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_72%_50%,rgba(128,33,232,0.10),transparent_70%)] max-md:bg-[radial-gradient(70%_40%_at_50%_30%,rgba(128,33,232,0.12),transparent_70%)]"
        />
        <StoryScene progress={scrollYProgress} active={active} compact={compact} animate={!reduce} locale={locale} />

        <Hero locale={locale} p={scrollYProgress} />
        {list.map((c, i) => (
          <ChapterPanel
            key={c.index}
            chapter={c}
            p={scrollYProgress}
            center={(i + 1) / list.length}
            last={i === list.length - 1}
          />
        ))}

        <ProgressRail p={scrollYProgress} labels={list.map((c) => c.index)} />

        <motion.div
          aria-hidden="true"
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 [@media(max-height:820px)]:hidden flex-col items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-subtle"
        >
          {pick(locale, "Scroll", "Défiler")}
          <LuArrowDown className="h-4 w-4 motion-safe:animate-bounce" />
        </motion.div>

        {/* Fade into the next section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-surface"
        />
      </div>
    </section>
  );
}
