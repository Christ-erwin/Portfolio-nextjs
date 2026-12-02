import type { Metadata } from "next";
import ScrollStory from "@/components/home/ScrollStory";
import ProjectsGallery from "@/components/home/ProjectsGallery";
import HomeSection2 from "@/components/AllSections/HomeComp/HomeSection2";
import Testimonials from "@/components/Testimonials";
import SiteCredit from "@/components/SiteCredit";
import PreFooter from "@/components/PreFooter";
import { getLocale } from "@/lib/locale.server";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const locale = await getLocale();

  return (
    <div className="flex flex-col">
      <ScrollStory locale={locale} />
      <ProjectsGallery locale={locale} />
      <HomeSection2 locale={locale} />
      <Testimonials locale={locale} />
      <SiteCredit locale={locale} />
      <PreFooter locale={locale} />
    </div>
  );
}
