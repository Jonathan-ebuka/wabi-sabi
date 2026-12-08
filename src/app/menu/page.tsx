import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GiantWord } from "@/components/GiantWord";
import { DietaryFilters, MenuFilterRoot } from "@/components/MenuFilter";
import { MenuSectionNav } from "@/components/MenuSectionNav";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";
import { FLAIR_ITEM_PREFIX, getMenu } from "@/lib/flair";
import { type DietaryTag, type MenuItem, dietaryLabels, filterTags, formatPrice, slugify } from "@/lib/menu";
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

/** The dish's cut-out photo, or an empty plate until one is supplied. */
function DishPhoto({ item }: { item: MenuItem }) {
  return (
    <div className="relative size-16 shrink-0 md:size-24">
      {item.photo ? (
        <Image
          src={item.photo}
          alt={item.photoAlt ?? item.name}
          fill
          sizes="96px"
          // Photos from Flair are already resized there.
          unoptimized={item.photo.startsWith("http")}
          className="object-contain drop-shadow-[0_8px_10px_rgb(18_8_9/0.22)]"
        />
      ) : (
        <span aria-hidden="true" className="absolute inset-[12%] rounded-full border border-ink/10 bg-ink/[0.03]" />
      )}
    </div>
  );
}

export default async function MenuPage() {
  // From Flair once it is connected; the sample menu until then.
  const menuSections = await getMenu();

  return (
    <>
      <header className="overflow-hidden bg-ink text-coral">
        <TopBar tone="dark" />
        <h1 className="mt-[calc(18vw+20.5px)] md:mt-[calc(10vw+24.5px)]">
          <span className="sr-only">Menu</span>
          <GiantWord word="MENU" fillClassName="fill-cream" />
        </h1>
      </header>

      <main className="flex-1 bg-cream text-ink">
        <MenuFilterRoot>
        {/* Category jump links: the current section is highlighted and slides to the front */}
        <MenuSectionNav
          sections={menuSections.map(({ id, title, items }) => ({
            id,
            title,
            tags: filterTags(items.flatMap((item) => item.tags ?? [])),
          }))}
        />

        <div className="mx-auto max-w-7xl px-5 pb-20 pt-10 md:px-16 md:pb-24 md:pt-14">
          {/* Dietary filters (they also explain the tags on each dish) */}
          <div className="mb-14 md:mb-20">
            <DietaryFilters />
          </div>

          <div className="space-y-20 md:space-y-28">
            {/* Nothing published in Flair yet (or it can't be reached) */}
            {menuSections.length === 0 && (
              <p className="py-16 text-center text-ink/60">
                Our menu is being updated. Please check back shortly, or call us on{" "}
                <a href={`tel:${restaurant.phone.tel}`} className="text-ember underline underline-offset-4">
                  {restaurant.phone.display}
                </a>
                .
              </p>
            )}
            {menuSections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                data-menu-section
                data-tags={filterTags(section.items.flatMap((item) => item.tags ?? []))}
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
                <ul className="border-t border-ink/10 md:col-span-8" data-reveal-stagger>
                  {section.items.map((item) => (
                    <li
                      key={item.name}
                      data-dish
                      data-tags={filterTags(item.tags)}
                      data-flair-item={`${FLAIR_ITEM_PREFIX}:${item.slug ?? slugify(item.name)}`}
                      className="flex items-center gap-4 border-b border-ink/10 py-5 md:gap-8 md:py-6"
                    >
                      <DishPhoto item={item} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-3">
                          <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] md:text-base md:tracking-[0.22em]">
                            {item.name}
                          </h3>
                          <span aria-hidden="true" className="mb-1 flex-1 border-b border-dotted border-ink/25" />
                          <p className="font-display text-base font-black tabular-nums md:text-lg">
                            {item.wasPrice && (
                              <s className="mr-2 text-sm font-medium text-ink/40 md:text-base">{formatPrice(item.wasPrice)}</s>
                            )}
                            {formatPrice(item.price)}
                          </p>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                          <p className="text-sm tracking-wide text-ink/65">{item.description}</p>
                          {item.tags?.map((tag) => <Tag key={tag} tag={tag} />)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <p data-reveal className="mt-20 border-t border-ink/10 pt-10 text-center text-sm text-ink/60">
            Tell us about any allergies when you book or order.
          </p>

          {/* Desktop only: phones already have Reserve in the bottom navigation */}
          <div className="mt-20 hidden text-center md:block" data-reveal>
            <Link
              href="/reserve"
              className="inline-block rounded-full bg-ember px-8 py-4 text-sm uppercase tracking-[0.12em] text-cream transition-opacity hover:opacity-85"
            >
              Reserve a table
            </Link>
          </div>
        </div>
        </MenuFilterRoot>
      </main>

      <SiteFooter />
    </>
  );
}
