import React from "react";
import Image from "next/image";
import { LuCodeXml, LuExternalLink, LuGithub } from "react-icons/lu";
import CaseStudyCard from "@/components/projects/CaseStudyCard";
import ProjectsNav from "@/components/projects/ProjectsNav";
import ClientWork from "@/components/ClientWork";
import Reveal from "@/components/ui/Reveal";
import { devProjects, projects, type DevProject } from "@/lib/projects";
import { pick, type Locale } from "@/lib/locale";

const GITHUB_URL = "https://github.com/Christ-erwin";
const STACK = ["React Native", "Next.js", "TypeScript", "NestJS", "Supabase", "PostgreSQL"];

function SectionHeader({
  tag,
  title,
  intro,
}: {
  tag: string;
  title: React.ReactNode;
  intro: string;
}) {
  return (
    <Reveal className="mb-10 max-w-2xl md:mb-14">
      <p className="section-tag">{tag}</p>
      <h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-5xl">{title}</h2>
      <p className="mt-4 leading-relaxed text-ink-muted">{intro}</p>
    </Reveal>
  );
}

function DevProjectCard({ p, locale }: { p: DevProject; locale: Locale }) {
  const newTab = pick(locale, "opens in a new tab", "ouvre un nouvel onglet");
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-surface p-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-surface-sunken">
        {p.cover ? (
          <Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 560px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-brand">
            <LuCodeXml className="h-10 w-10" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4 pt-5 md:p-5">
        <h3 className="text-2xl font-semibold tracking-tight text-ink">{p.name}</h3>
        <p className="leading-relaxed text-ink-muted">{pick(locale, p.description.en, p.description.fr)}</p>
        <ul className="flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <li key={s} className="rounded-full bg-brand-tint px-2.5 py-1 font-mono text-xs text-brand-strong">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-3 border-t border-line pt-4">
          {p.live && (
            <a
              href={p.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong transition-colors"
            >
              <LuExternalLink className="h-4 w-4" aria-hidden="true" />
              {pick(locale, "Live", "En ligne")}
              <span className="sr-only">({newTab})</span>
            </a>
          )}
          {p.repo && (
            <a
              href={p.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-alt transition-colors"
            >
              <LuGithub className="h-4 w-4" aria-hidden="true" />
              {pick(locale, "Code", "Code")}
              <span className="sr-only">({newTab})</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function DevEmptyState({ locale }: { locale: Locale }) {
  return (
    <Reveal>
      <div className="relative overflow-hidden rounded-[28px] border border-dashed border-brand/30 bg-surface p-8 md:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(128,33,232,0.14),transparent_70%)]"
        />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand-strong">
              <span className="h-1.5 w-1.5 rounded-full bg-brand motion-safe:animate-pulse" />
              {pick(locale, "Being documented", "En cours de documentation")}
            </span>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              {pick(locale, "Development projects are coming", "Les projets de développement arrivent")}
            </h3>
            <p className="mt-3 leading-relaxed text-ink-muted">
              {pick(
                locale,
                "Web and mobile apps I built end to end — interface, API and database — will be published here with their stack, architecture and source code. In the meantime, my code is on GitHub.",
                "Les applications web et mobiles que j'ai construites de bout en bout — interface, API et base de données — seront publiées ici avec leur stack, leur architecture et leur code source. En attendant, mon code est sur GitHub."
              )}
            </p>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {STACK.map((s) => (
                <li key={s} className="rounded-full border border-line bg-surface-alt px-3 py-1 font-mono text-xs text-ink-muted">
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-brand-strong transition-colors"
          >
            <LuGithub className="h-4 w-4" aria-hidden="true" />
            {pick(locale, "See my GitHub", "Voir mon GitHub")}
            <span className="sr-only">({pick(locale, "opens in a new tab", "ouvre un nouvel onglet")})</span>
          </a>
        </div>
      </div>
    </Reveal>
  );
}

export default function ProjectsSection2({ locale }: { locale: Locale }) {
  const [featured, ...concepts] = projects;

  return (
    <div className="relative">
      <ProjectsNav
        label={pick(locale, "Project categories", "Catégories de projets")}
        items={[
          { id: "design", label: pick(locale, "UX/UI Design", "Design UX/UI"), meta: String(projects.length) },
          {
            id: "dev",
            label: pick(locale, "Development", "Développement"),
            meta: devProjects.length ? String(devProjects.length) : pick(locale, "soon", "bientôt"),
          },
          { id: "clients", label: pick(locale, "Client work", "Missions clients"), meta: "NDA" },
        ]}
      />

      <section id="design" className="w-full scroll-mt-36 bg-surface px-6 pt-16 pb-24 md:pt-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            tag={pick(locale, "UX/UI Design", "Design UX/UI")}
            title={
              <>
                {pick(locale, "Case studies, ", "Études de cas, ")}
                <span className="grad-text">{pick(locale, "end to end.", "de bout en bout.")}</span>
              </>
            }
            intro={pick(
              locale,
              "One client project (published with permission) and four self-initiated projects. Each write-up covers the problem, the constraints, the decisions and how I'd measure success.",
              "Un projet client (publié avec autorisation) et quatre projets auto-initiés. Chaque étude couvre le problème, les contraintes, les décisions et la façon dont je mesurerais le succès."
            )}
          />
          <div className="flex flex-col gap-6">
            <Reveal>
              <CaseStudyCard project={featured} locale={locale} index={0} featured priority />
            </Reveal>
            <div className="grid gap-6 md:grid-cols-2">
              {concepts.map((p, i) => (
                <Reveal key={p.slug} delay={(i % 2) * 0.08} className="h-full">
                  <CaseStudyCard project={p} locale={locale} index={i + 1} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="dev" className="w-full scroll-mt-36 bg-surface-alt px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            tag={pick(locale, "Full-Stack Development", "Développement Full-Stack")}
            title={
              <>
                {pick(locale, "Products I ", "Des produits que j'ai ")}
                <span className="grad-text">{pick(locale, "built.", "développés.")}</span>
              </>
            }
            intro={pick(
              locale,
              "From the interface to the API and the database — React Native and Next.js on the front, NestJS and Supabase on the back.",
              "De l'interface à l'API et à la base de données — React Native et Next.js côté front, NestJS et Supabase côté back."
            )}
          />
          {devProjects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {devProjects.map((p, i) => (
                <Reveal key={p.name} delay={(i % 2) * 0.08} className="h-full">
                  <DevProjectCard p={p} locale={locale} />
                </Reveal>
              ))}
            </div>
          ) : (
            <DevEmptyState locale={locale} />
          )}
        </div>
      </section>

      <ClientWork locale={locale} />
    </div>
  );
}
