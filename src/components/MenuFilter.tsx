"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { type DietaryTag, dietaryLabels } from "@/lib/menu";

/**
 * Dietary filter for the menu. The chosen tag is set as `data-filter` on a
 * wrapper, and CSS (globals.css) hides every dish, section and category chip
 * whose `data-tags` don't include it, so the menu itself stays server-rendered.
 */
const FilterContext = createContext<{ filter: DietaryTag | null; setFilter: (t: DietaryTag | null) => void }>({
  filter: null,
  setFilter: () => {},
});

export function MenuFilterRoot({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [filter, setFilter] = useState<DietaryTag | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // The page got shorter or longer: re-measure scroll effects and the category bar.
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("resize"));
    });
  }, [filter]);

  return (
    <FilterContext.Provider value={{ filter, setFilter }}>
      <div data-filter={filter ?? undefined} className={className}>
        {children}
      </div>
    </FilterContext.Provider>
  );
}

export function DietaryFilters() {
  const { filter, setFilter } = useContext(FilterContext);
  const tags = Object.keys(dietaryLabels) as DietaryTag[];

  const chip = (active: boolean) =>
    `flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-colors ${
      active ? "border-ink bg-ink text-cream" : "border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
    }`;

  return (
    <div
      role="group"
      aria-label="Filter dishes"
      // Phones: one row to swipe sideways; larger screens: wraps.
      className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0"
    >
      <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)} className={chip(filter === null)}>
        All dishes
      </button>
      {tags.map((tag) => {
        const active = filter === tag;
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={active}
            onClick={() => setFilter(active ? null : tag)}
            className={chip(active)}
          >
            <span
              aria-hidden="true"
              className={`rounded-full border px-1.5 py-px text-[10px] font-medium uppercase tracking-[0.1em] ${
                active ? "border-cream/40" : tag === "Spicy" ? "border-ember/60 text-ember" : "border-ink/30"
              }`}
            >
              {tag}
            </span>
            {dietaryLabels[tag]}
          </button>
        );
      })}
    </div>
  );
}
