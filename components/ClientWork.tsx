import React from "react";
import { LuLock, LuArrowRight } from "react-icons/lu";
import { pick, type Locale } from "@/lib/locale";
import Reveal from "@/components/ui/Reveal";

type Engagement = {
  company: string;
  period: string;
  role: { en: string; fr: string };
  domain: { en: string; fr: string };
  work: { en: string; fr: string };
};

const engagements: Engagement[] = [
  {
    company: "Orange Côte d'Ivoire",
    period: "2026",
    role: {
      en: "UI/UX Designer (via Synelia)",
      fr: "UI/UX Designer (via Synelia)",
    },
    domain: { en: "Telecom · self-service", fr: "Télécom · self-service" },
    work: {
      en: "Designing and refining core user flows and interfaces for one of West Africa's largest telecom operators, working alongside product and engineering.",
      fr: "Conception et amélioration des parcours et interfaces clés pour l'un des plus grands opérateurs télécom d'Afrique de l'Ouest, en lien avec les équipes produit et ingénierie.",
    },
  },
  {
    company: "Yoomi",
    period: "2024 – 2026",
    role: {
      en: "UI/UX Designer — sole designer",
      fr: "UI/UX Designer — designer unique",
    },
    domain: {
      en: "Smart home · real-estate investment · property management · restaurant booking",
      fr: "Maison connectée · investissement immobilier · gestion locative · réservation de restaurant",
    },
    work: {
      en: "Full product design across four products: UX research, information architecture, high-fidelity UI, design systems and interactive prototypes used directly in user-testing sessions and dev handoff.",
      fr: "Design produit complet sur quatre produits : recherche UX, architecture de l'information, UI haute-fidélité, design systems et prototypes interactifs utilisés en tests utilisateurs et en handoff dev.",
    },
  },
  {
    company: "Dughu",
    period: "Feb – May 2025",
    role: { en: "Consultant UI/UX Designer", fr: "UI/UX Designer consultant" },
    domain: { en: "Web & mobile products", fr: "Produits web & mobile" },
    work: {
      en: "End-to-end UX audits with strategic recommendations for conversion and retention, plus wireframes, UI and interactive prototypes aligned with business goals.",
      fr: "Audits UX de bout en bout avec recommandations stratégiques pour la conversion et la rétention, ainsi que wireframes, UI et prototypes interactifs alignés sur les objectifs business.",
    },
  },
  {
    company: "Wegam",
    period: "2022 – 2024",
    role: {
      en: "Web Developer & UI/UX Designer",
      fr: "Développeur Web & UI/UX Designer",
    },
    domain: { en: "Gaming platform", fr: "Plateforme gaming" },
    work: {
      en: "UX/UI mockups and prototypes for platform features used by active users, implemented in collaboration with the frontend team.",
      fr: "Maquettes UX/UI et prototypes de fonctionnalités utilisées par des utilisateurs actifs, implémentées en collaboration avec l'équipe frontend.",
    },
  },
];

export default function ClientWork({ locale }: { locale: Locale }) {
  return (
    <section id="clients" className="w-full scroll-mt-36 bg-surface px-6 py-24">
      <div className="max-w-6xl mx-auto">
        <Reveal className="mb-10 max-w-2xl md:mb-14">
          <p className="section-tag">
            {pick(locale, "Client work", "Missions clients")}
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-ink leading-[1.1]">
            {pick(locale, "Under NDA — ", "Sous NDA — ")}
            <span className="grad-text">
              {pick(locale, "available on request.", "disponible sur demande.")}
            </span>
          </h2>
          <p className="mt-4 text-ink-muted leading-relaxed">
            {pick(
              locale,
              "My work for Orange, Yoomi and Dughu is covered by confidentiality agreements, so I can't publish the screens here. Below is the shape of each engagement. I'm happy to walk through the process, my decisions and the outcomes in a call or portfolio review.",
              "Mon travail pour Orange, Yoomi et Dughu est couvert par des accords de confidentialité, donc je ne peux pas publier les écrans ici. Voici la nature de chaque mission. Je peux volontiers détailler le processus, mes décisions et les résultats lors d'un appel ou d'une revue de portfolio.",
            )}
          </p>
        </Reveal>

        <Reveal>
          <ul className="grid gap-5 md:grid-cols-2">
            {engagements.map((e) => (
              <li
                key={e.company}
                className="flex h-full flex-col rounded-[24px] border border-line bg-surface-alt p-6 md:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xl font-semibold tracking-tight text-ink">
                      {e.company}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-ink-muted">
                      {pick(locale, e.role.en, e.role.fr)}
                    </p>
                  </div>
                  <span className="flex-shrink-0 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-subtle">
                    {e.period}
                  </span>
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-brand-strong">
                  {pick(locale, e.domain.en, e.domain.fr)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {pick(locale, e.work.en, e.work.fr)}
                </p>
                <p className="mt-auto flex items-center gap-1.5 pt-5 text-xs font-medium text-ink-subtle">
                  <LuLock className="h-3.5 w-3.5" aria-hidden="true" />
                  {pick(
                    locale,
                    "Confidential — screens not published",
                    "Confidentiel — écrans non publiés",
                  )}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-ink-muted">
          <span>
            {pick(
              locale,
              "Need to see confidential work?",
              "Besoin de voir du travail confidentiel ?",
            )}
          </span>
          <a
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 font-semibold text-white hover:bg-brand-strong transition-colors"
          >
            {pick(locale, "Request a walkthrough", "Demander une présentation")}
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
