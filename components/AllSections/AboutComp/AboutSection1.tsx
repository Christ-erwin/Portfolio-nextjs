import React from "react";
import { LuDownload } from "react-icons/lu";
import PageHero from "@/components/PageHero";
import { pick, type Locale } from "@/lib/locale";

export default function AboutSection1({ locale }: { locale: Locale }) {
  return (
    <PageHero
      locale={locale}
      stage="code"
      eyebrow={pick(locale, "About me", "À propos")}
      title={
        <>
          {pick(locale, "Designer who ", "Designer qui ")}
          <span className="grad-text">
            {pick(locale, "thinks in code", "pense en code")}
          </span>
        </>
      }
    >
      <a
        href="/cv/christ-erwin-fram-cv.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/80 px-6 py-3 text-sm font-semibold text-ink backdrop-blur-sm hover:bg-surface-alt transition-colors"
      >
        <LuDownload className="w-4 h-4" aria-hidden="true" />
        {pick(locale, "Download résumé (PDF)", "Télécharger le CV (PDF)")}
      </a>
    </PageHero>
  );
}
