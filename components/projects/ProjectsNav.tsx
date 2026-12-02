"use client";

import { useEffect, useState } from "react";

export type NavItem = { id: string; label: string; meta: string };

/** Sticky section switcher for the Projects page, with scroll-spy. */
export default function ProjectsNav({ items, label }: { items: NavItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label={label} className="sticky top-[5.25rem] z-30 flex justify-center px-3 pointer-events-none">
      <ul className="pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-full border border-black/5 bg-white/85 p-1.5 shadow-[0_10px_30px_-15px_rgba(15,15,18,0.3)] backdrop-blur-xl">
        {items.map((item) => {
          const on = item.id === active;
          return (
            <li key={item.id} className="flex-shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={on ? "true" : undefined}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  on ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
                <span
                  className={`hidden rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:inline ${
                    on ? "bg-white/20 text-white" : "bg-surface-alt text-ink-subtle"
                  }`}
                >
                  {item.meta}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
