import React from "react";
import PageHero from "@/components/PageHero";
import { pick, type Locale } from "@/lib/locale";

export default function HomeLinkSection1({ locale }: { locale: Locale }) {
  return (
    <PageHero
      locale={locale}
      badge={pick(locale, "Client Project", "Projet client")}
      eyebrow={pick(locale, "Smart home · iOS & Android", "Maison connectée · iOS & Android")}
      priority
      image="https://res.cloudinary.com/docanichi/image/upload/v1778846969/Free_iPhone_17_Pro_f9dyxw.png"
      title="HomeLink"
      subtitle={pick(
        locale,
        "Smart Home App — buy, install & control your connected devices from one place.",
        "App maison connectée — acheter, installer et contrôler vos appareils connectés depuis un seul endroit."
      )}
      tags={pick(
        locale,
        ["Product Discovery", "UI Design", "Prototyping", "iOS & Android", "Design System"],
        ["Découverte produit", "Design UI", "Prototypage", "iOS & Android", "Design System"]
      )}
    />
  );
}
