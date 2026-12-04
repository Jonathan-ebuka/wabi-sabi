"use client";

import Link from "next/link";
import { useState } from "react";
import { PhotoFrame } from "@/components/PhotoFrame";
import type { Dish } from "@/lib/menu";

/** "First, the food": one large featured plate, with small plates to switch between dishes. */
export function FoodShowcase({ dishes }: { dishes: Dish[] }) {
  const [activeId, setActiveId] = useState(dishes[0]?.id);
  const active = dishes.find((d) => d.id === activeId) ?? dishes[0];
  if (!active) return null;

  return (
    <div className="mt-20 grid items-center gap-12 md:mt-28 md:grid-cols-12 md:gap-6">
      <div className="order-2 flex flex-col items-center text-center md:order-1 md:col-span-3" aria-live="polite" data-reveal>
        <h3 className="text-2xl font-medium uppercase leading-tight md:text-[1.7rem]">{active.name}</h3>
        <p className="mt-4 mx-auto max-w-[12rem] text-sm leading-snug tracking-wide text-cream/80">
          {active.notes.join(" / ")}
        </p>
        {/* Desktop: full-menu button sits with the featured dish (phones show it at the end of the section) */}
        <Link
          href="/menu"
          className="mt-8 hidden items-center justify-center rounded-full border border-cream/40 px-7 py-3.5 text-sm uppercase tracking-[0.12em] transition-colors hover:border-cream hover:bg-cream hover:text-ink md:inline-flex"
        >
          View full menu
        </Link>
      </div>

      <div className="order-1 md:order-2 md:col-span-6 md:col-start-4" data-scroll-rotate="40">
        <PhotoFrame
          key={active.id}
          photo={active.photo}
          sizes="(max-width: 768px) 90vw, 40vw"
          clip={false}
          className="rise relative mx-auto aspect-square w-[80vw] max-w-md rounded-full drop-shadow-[0_28px_40px_rgb(0_0_0/0.45)] md:w-full"
          placeholderClassName="plate rounded-full"
        />
      </div>

      <ul className="order-3 flex justify-center gap-6 self-end md:col-span-3" data-reveal-stagger>
        {dishes.map((dish) => {
          const selected = dish.id === active.id;
          return (
            <li key={dish.id}>
              <button
                type="button"
                onClick={() => setActiveId(dish.id)}
                aria-pressed={selected}
                className="group flex w-20 flex-col items-center gap-3 text-center"
              >
                <PhotoFrame
                  photo={dish.photo}
                  sizes="80px"
                  className={`relative size-16 rounded-full ring-1 ring-offset-4 ring-offset-ink transition ${
                    selected ? "ring-cream" : "ring-transparent opacity-70 group-hover:opacity-100"
                  }`}
                  placeholderClassName="plate rounded-full"
                />
                <span className="eyebrow leading-snug">{dish.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
