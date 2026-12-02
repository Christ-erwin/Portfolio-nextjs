import React from "react";
import PageHero from "@/components/PageHero";
import { pick, type Locale } from "@/lib/locale";

export default function ContactSection1({ locale }: { locale: Locale }) {
  return (
    <PageHero
      locale={locale}
      stage="research"
      eyebrow="Contact"
      title={
        <>
          {pick(locale, "Let's build something", "Construisons quelque chose")}
          <br />
          <span className="grad-text">
            {pick(locale, "great together", "de grand, ensemble")}
          </span>
        </>
      }
      subtitle={pick(
        locale,
        "Available for remote contracts, freelance missions, and full-time roles. I typically respond within 24 hours.",
        "Disponible pour des contrats remote, des missions freelance ou des postes à temps plein. Je réponds généralement sous 24 heures."
      )}
    />
  );
}
