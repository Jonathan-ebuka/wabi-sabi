import type { Metadata } from "next";
import Link from "next/link";
import { GiantWord } from "@/components/GiantWord";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";
import { type DietaryTag, dietaryLabels, formatPrice, menuSections } from "@/lib/menu";
import { restaurant } from "@/lib/restaurant";

export const metadata: Metadata = {
  title: "Menu",
  description: `The menu at ${restaurant.name}, ${restaurant.address.locality}, ${restaurant.address.city}. ${restaurant.tagline}`,
};

function Tag({ tag }: { tag: DietaryTag }) {
  return (
    <abbr
      title={dietaryLabels[tag]}
      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] no-underline ${
        tag === "Spicy" ? "border-ember/60 text-ember" : "border-ink/30 text-ink/70"
      }`}
    >
      {tag}
    </abbr>
  );
}

export default function MenuPage() {
  return (
    <>
      <header className="overflow-hidden bg-ink text-coral">
        <TopBar tone="dark" />
        <div className="eyebrow mt-[18vw] flex justify-between px-5 md:mt-[10vw] md:px-16">
          <span>First, the food</span>
          <span className="hidden md:inline">A changing selection</span>
          <span>{restaurant.address.city}</span>
        </div>
        <h1 className="mt-1 md:mt-2">
          <span className="sr-only">Menu</span>
          <GiantWord word="MENU" fillClassName="fill-cream" />
        </h1>
      </header>

      <main className="flex-1 bg-cream text-ink">
        {/* Category jump links */}
        <nav aria-label="Menu sections" className="sticky top-0 z-30 border-b border-ink/10 bg-cream/95 backdrop-blur">
          <ul className="mx-auto flex max-w-7xl no-scrollbar gap-2 overflow-x-auto px-5 py-3 md:px-16">
            {menuSections.map((section) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  className="block rounded-full border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.12em] text-ink/75 transition-colors hover:border-ink hover:bg-ink hover:text-cream"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto max-w-7xl px-5 pb-24 pt-16 md:px-16 md:pt-24">

          <div className="space-y-20 md:space-y-28">
            {menuSections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-24 grid gap-8 md:grid-cols-12"
              >
                <div className="md:col-span-4" data-reveal>
                  <div className="md:sticky md:top-24">
                    <h2
                      id={`${section.id}-title`}
                      className="font-display text-3xl font-black uppercase leading-none md:text-5xl"
                    >
                      {section.title}
                    </h2>
                    {section.note && <p className="mt-3 text-sm text-ink/60">{section.note}</p>}
                  </div>
                </div>
                <ul className="divide-y divide-ink/10 border-y border-ink/10 md:col-span-8" data-reveal-stagger>
                  {section.items.map((item) => (
                    <li key={item.name} className="py-6">
                      <div className="flex items-baseline gap-3">
                        <h3 className="text-lg font-medium uppercase tracking-wide md:text-xl">{item.name}</h3>
                        <span aria-hidden="true" className="mb-1 flex-1 border-b border-dotted border-ink/25" />
                        <p className="font-display text-base font-black tabular-nums md:text-lg">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <p className="text-sm tracking-wide text-ink/65">{item.description}</p>
                        {item.tags?.map((tag) => <Tag key={tag} tag={tag} />)}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div data-reveal className="mt-20 flex flex-col gap-6 border-t border-ink/10 pt-10 text-sm text-ink/60 md:flex-row md:items-center md:justify-between">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {(Object.keys(dietaryLabels) as DietaryTag[]).map((tag) => (
                <li key={tag} className="flex items-center gap-2">
                  <Tag tag={tag} /> {dietaryLabels[tag]}
                </li>
              ))}
            </ul>
            <p>Tell us about any allergies when you book or order.</p>
          </div>

          <div className="mt-20 text-center" data-reveal>
            <p className="font-display text-3xl font-black uppercase md:text-5xl">Come hungry.</p>
            <Link
              href="/reserve"
              className="mt-8 inline-block rounded-full bg-ember px-8 py-4 text-sm uppercase tracking-[0.12em] text-cream transition-opacity hover:opacity-85"
            >
              Reserve a table
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
