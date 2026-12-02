import Image from "next/image";
import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import Tilt from "@/components/ui/Tilt";
import { pick, type Locale } from "@/lib/locale";
import type { Project } from "@/lib/projects";

/**
 * Case-study card for the Projects page. `featured` renders a wide,
 * side-by-side layout; otherwise a vertical card for the grid.
 * The whole card is one link (stretched from the title).
 */
export default function CaseStudyCard({
  project,
  locale,
  index,
  featured = false,
  priority = false,
}: {
  project: Project;
  locale: Locale;
  index: number;
  featured?: boolean;
  priority?: boolean;
}) {
  const t = (b: { en: string; fr: string }) => pick(locale, b.en, b.fr);

  return (
    <Tilt max={featured ? 2.5 : 4} className="h-full rounded-[28px]">
      <article
        className={`group relative grid h-full overflow-hidden rounded-[28px] border border-line bg-surface p-3 transition-shadow duration-300 hover:shadow-[0_30px_60px_-35px_rgba(95,20,171,0.45)] ${
          featured ? "md:grid-cols-[1.25fr_1fr]" : "grid-rows-[auto_1fr]"
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-[20px] bg-surface-sunken ${
            featured ? "aspect-[16/10] md:aspect-auto md:min-h-[26rem]" : "aspect-[4/3]"
          }`}
        >
          <Image
            src={project.cover}
            alt=""
            fill
            priority={priority}
            sizes={featured ? "(max-width: 768px) 100vw, 640px" : "(max-width: 768px) 100vw, 560px"}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none"
          />
          <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
            {t(project.kind)}
          </span>
        </div>

        <div className={`flex flex-col gap-4 ${featured ? "p-5 md:p-8" : "p-4 pt-5 md:p-5"}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs text-ink-subtle">{String(index + 1).padStart(2, "0")}</span>
              <h3 className={`mt-1 font-semibold tracking-tight text-ink ${featured ? "text-3xl md:text-4xl" : "text-2xl"}`}>
                <Link
                  prefetch
                  href={`/projects/${project.slug}`}
                  className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                >
                  {project.name}
                </Link>
              </h3>
              <p className="mt-1 text-sm font-medium text-ink-muted">{t(project.subtitle)}</p>
            </div>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-transparent group-hover:bg-ink group-hover:text-white"
            >
              <LuArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45 motion-reduce:transform-none" />
            </span>
          </div>

          {featured && <p className="leading-relaxed text-ink-muted">{t(project.description)}</p>}

          <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                {pick(locale, "Role", "Rôle")}
              </dt>
              <dd className="mt-1 font-medium text-ink">{t(project.role)}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                {pick(locale, "Timeline", "Durée")}
              </dt>
              <dd className="mt-1 font-medium text-ink">{t(project.timeline)}</dd>
            </div>
          </dl>

          <ul className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-muted">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </Tilt>
  );
}
