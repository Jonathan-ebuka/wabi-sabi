"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Section = { id: string; title: string; tags?: string };

/**
 * Sticky category bar for the menu. While scrolling, the chip for the section
 * being read is highlighted and slid to the front of the bar.
 */
export function MenuSectionNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const spacerRef = useRef<HTMLLIElement>(null);

  // Work out which section is being read: the last one whose top has passed just below the bar.
  useEffect(() => {
    const update = () => {
      const line = (navRef.current?.getBoundingClientRect().bottom ?? 0) + 120;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      // Only sections currently shown (a dietary filter can hide some).
      const shown = sections.filter(({ id }) => document.getElementById(id)?.offsetParent);
      let current = shown[0]?.id;
      for (const { id } of shown) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (atBottom) current = shown[shown.length - 1]?.id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  // When the chips overflow the bar, add room after the last one so any chip can sit at the front.
  useLayoutEffect(() => {
    const list = listRef.current;
    const spacer = spacerRef.current;
    if (!list || !spacer) return;
    const size = () => {
      spacer.style.width = "0px";
      if (list.scrollWidth <= list.clientWidth) return;
      const last = spacer.previousElementSibling as HTMLElement | null;
      const pad = parseFloat(getComputedStyle(list).paddingLeft);
      spacer.style.width = `${Math.max(0, list.clientWidth - pad * 2 - (last?.offsetWidth ?? 0) - 8)}px`;
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  // Slide the active chip to the front.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (!list || !chip || list.scrollWidth <= list.clientWidth) return;
    const pad = parseFloat(getComputedStyle(list).paddingLeft);
    list.scrollTo({ left: chip.offsetLeft - pad, behavior: "smooth" });
  }, [active]);

  return (
    <nav
      ref={navRef}
      aria-label="Menu sections"
      className="sticky top-0 z-30 border-b border-ink/10 bg-cream/95 backdrop-blur"
    >
      <ul ref={listRef} className="relative mx-auto flex max-w-7xl no-scrollbar gap-2 overflow-x-auto px-5 py-3 md:px-16">
        {sections.map((section) => {
          const isActive = section.id === active;
          return (
            <li key={section.id} data-section={section.id} data-section-chip data-tags={section.tags} className="shrink-0">
              <a
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`block rounded-full border px-4 py-2 text-xs uppercase tracking-[0.12em] transition-colors ${
                  isActive
                    ? "border-ink bg-ink text-cream"
                    : "border-ink/15 text-ink/75 hover:border-ink hover:text-ink"
                }`}
              >
                {section.title}
              </a>
            </li>
          );
        })}
        <li ref={spacerRef} aria-hidden="true" className="shrink-0" />
      </ul>
    </nav>
  );
}
