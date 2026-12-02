"use client";

import Menu from "@/components/Menu";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { pick, type Locale } from "@/lib/locale";

export default function AppWrapper({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lg"
      >
        {pick(locale, "Skip to content", "Aller au contenu")}
      </a>
      <SmoothScroll />
      <Menu locale={locale} />
      {/* No exit/enter page transition: it held every navigation ~500ms.
          Motion lives in the pages themselves (scroll story, reveals). */}
      <main id="main" className="min-h-screen flex flex-col">
        {children}
      </main>
      <Footer locale={locale} />
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </>
  );
}
