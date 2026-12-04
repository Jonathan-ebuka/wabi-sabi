import type { Metadata } from "next";
import Link from "next/link";
import { GiantWord } from "@/components/GiantWord";
import { SiteFooter } from "@/components/SiteFooter";
import { type DietaryTag, dietaryLabels, formatPrice, isSampleMenu, menuSections } from "@/lib/menu";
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
        tag === "Spicy" ? "border-coral/60 text-coral" : "border-cream/30 text-cream/70"
      }`}
    >
      {tag}
    </abbr>
  );
}

export default function MenuPage() {
  return (
    <>
      <header className="overflow-hidden bg-cream text-ember">
        <div className="flex items-start justify-between px-5 pt-5 md:px-16 md:pt-6">
          <Link href="/" className="flex items-baseline gap-3">
            <span lang="ja" className="font-jp text-xl">{restaurant.nameJapanese}</span>
            <span className="font-display text-lg font-black uppercase text-ink">{restaurant.name}</span>
          </Link>
          <a
            href={restaurant.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap pt-1 text-[11px] font-medium uppercase tracking-[0.12em] underline underline-offset-4 md:text-base"
          >
            {restaurant.instagram.handle}
          </a>
        </div>
        <div className="eyebrow mt-[18vw] flex justify-between px-5 md:mt-[10vw] md:px-16">
          <span>First, the food</span>
          <span className="hidden md:inline">A changing selection</span>
          <span>{restaurant.address.city}</span>
        </div>
        <h1 className="mt-1 md:mt-2">
          <span className="sr-only">Menu</span>
          <GiantWord word="MENU" />
        </h1>
      </header>

      <main className="flex-1 bg-ink">
        {/* Category jump links */}
        <nav aria-label="Menu sections" className="sticky top-0 z-30 border-b border-cream/10 bg-ink/95 backdrop-blur">
          <ul className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] md:px-16">
            {menuSections.map((section) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  className="block rounded-full border border-cream/15 px-4 py-2 text-xs uppercase tracking-[0.12em] text-cream/75 transition-colors hover:border-cream hover:text-cream"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto max-w-7xl px-5 pb-24 pt-14 md:px-16 md:pt-20">
          {isSampleMenu && (
            <p className="mb-14 max-w-2xl border-l-2 border-coral pl-4 text-sm leading-relaxed text-cream/70">
              Sample menu: dishes and prices shown here are placeholders. For what’s on today, see{" "}
              <a href={restaurant.instagram.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {restaurant.instagram.handle}
              </a>{" "}
              or call {restaurant.phone.display}.
            </p>
          )}

          <div className="space-y-20 md:space-y-28">
            {menuSections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-24 grid gap-8 md:grid-cols-12"
              >
                <div className="md:col-span-4">
                  <div className="md:sticky md:top-24">
                    <h2
                      id={`${section.id}-title`}
                      className="font-display text-3xl font-black uppercase leading-none md:text-5xl"
                    >
                      {section.title}
                    </h2>
                    {section.note && <p className="mt-3 text-sm text-cream/60">{section.note}</p>}
                  </div>
                </div>
                <ul className="divide-y divide-cream/10 border-y border-cream/10 md:col-span-8">
                  {section.items.map((item) => (
                    <li key={item.name} className="py-6">
                      <div className="flex items-baseline gap-3">
                        <h3 className="text-lg font-medium uppercase tracking-wide md:text-xl">{item.name}</h3>
                        <span aria-hidden="true" className="mb-1 flex-1 border-b border-dotted border-cream/25" />
                        <p className="font-display text-base font-black tabular-nums md:text-lg">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <p className="text-sm tracking-wide text-cream/65">{item.description}</p>
                        {item.tags?.map((tag) => <Tag key={tag} tag={tag} />)}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-20 flex flex-col gap-6 border-t border-cream/10 pt-10 text-sm text-cream/60 md:flex-row md:items-center md:justify-between">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {(Object.keys(dietaryLabels) as DietaryTag[]).map((tag) => (
                <li key={tag} className="flex items-center gap-2">
                  <Tag tag={tag} /> {dietaryLabels[tag]}
                </li>
              ))}
            </ul>
            <p>Tell us about any allergies when you book or order.</p>
          </div>

          <div className="mt-20 text-center">
            <p className="font-display text-3xl font-black uppercase md:text-5xl">Come hungry.</p>
            <Link
              href="/reserve"
              className="mt-8 inline-block rounded-full bg-ember px-8 py-4 text-sm uppercase tracking-[0.12em] transition-opacity hover:opacity-85"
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
