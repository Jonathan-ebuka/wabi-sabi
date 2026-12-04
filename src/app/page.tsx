import Link from "next/link";
import { FoodShowcase } from "@/components/FoodShowcase";
import { OpenStatus } from "@/components/OpenStatus";
import { PhotoFrame } from "@/components/PhotoFrame";
import { GiantWord } from "@/components/GiantWord";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";
import { heroPhotos } from "@/lib/media";
import { featuredDishes } from "@/lib/menu";
import { hours, mapsUrl, restaurant } from "@/lib/restaurant";

const { address, phone, instagram } = restaurant;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: restaurant.name,
  alternateName: restaurant.nameJapanese,
  slogan: restaurant.tagline,
  telephone: phone.tel,
  acceptsReservations: true,
  sameAs: [instagram.url],
  address: {
    "@type": "PostalAddress",
    streetAddress: address.line1,
    addressLocality: `${address.locality}, ${address.city}`,
    addressCountry: address.countryCode,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "17:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday"],
      opens: "12:00",
      closes: "23:00",
    },
  ],
};

/** Outlined pill button for dark sections. */
const outlineButton =
  "inline-flex items-center justify-center rounded-full border border-cream/40 px-7 py-3.5 text-sm uppercase tracking-[0.12em] transition-colors hover:border-cream hover:bg-cream hover:text-ink";

const heroLabels = ["Bold flavors", "Cozy evenings", "Victoria Island", "Lagos"];

function Hero() {
  return (
    <header className="relative overflow-hidden bg-cream text-ember">
      <TopBar />

      {/* Left photo square */}
      <PhotoFrame
        photo={heroPhotos.small}
        sizes="96px"
        priority
        className="absolute left-16 top-[14vw] z-10 hidden size-[6.5vw] md:block"
        placeholderClassName="bg-gradient-to-br from-coral to-ember-deep"
        placeholder={<span className="font-jp text-2xl text-cream/90">侘</span>}
      />

      {/* Center portrait, overlapping the giant word */}
      <PhotoFrame
        photo={heroPhotos.portrait}
        sizes="(max-width: 768px) 40vw, 20vw"
        priority
        className="rise absolute left-1/2 top-[34vw] z-10 aspect-[4/5] w-[30vw] -translate-x-1/2 md:top-[12.5vw] md:w-[20vw]"
        placeholderClassName="bg-gradient-to-b from-ember to-ember-deep"
        placeholder={
          <span lang="ja" className="font-jp text-[12vw] leading-none text-cream [writing-mode:vertical-rl] md:text-[7vw]">
            {restaurant.nameJapanese}
          </span>
        }
      />

      {/* Right detail square */}
      <PhotoFrame
        photo={heroPhotos.detail}
        sizes="96px"
        className="absolute right-16 top-[17.5vw] z-10 hidden size-[6.5vw] md:block"
        placeholderClassName="bg-gradient-to-tr from-coral via-[#f08a6a] to-coral"
      />

      {/* Label row */}
      <ul className="eyebrow relative z-0 mt-[calc(40vw+2.5rem)] text-[10px]! md:text-[0.6875rem]! flex justify-between px-5 md:mt-[calc(19.5vw+3.5rem)] md:px-16">
        {heroLabels.map((label, i) => (
          <li
            key={label}
            className={`${i < 2 ? "hidden md:block" : ""} ${i === 1 ? "md:mr-auto md:ml-[12vw]" : ""} ${
              i === 2 ? "md:mr-[8vw]" : ""
            }`}
          >
            {label}
          </li>
        ))}
      </ul>

      {/* Giant word: its foot is cut off where the dark section begins */}
      <h1 className="relative z-0 mt-1 md:mt-2">
        <span className="sr-only">
          {restaurant.name} ({restaurant.nameJapanese})
        </span>
        <GiantWord word="WABI" />
      </h1>
    </header>
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Hero />

      <main className="flex-1">
        {/* First, the food */}
        <section id="menu" className="bg-ink px-5 pb-28 pt-20 md:px-16 md:pb-36 md:pt-28">
          <div className="mx-auto max-w-7xl">
            <div className="md:ml-[25%]">
              <h2 className="font-display text-4xl font-black uppercase leading-none md:text-6xl">
                First, the food
              </h2>
              <p className="mt-6 max-w-[17rem] text-sm leading-snug tracking-wide text-cream/80">
                {restaurant.tagline}
              </p>
            </div>
            <FoodShowcase dishes={featuredDishes} />
            {/* Phones: menu button at the end of the section (desktop shows it beside the featured dish) */}
            <div className="mt-14 md:hidden">
              <Link href="/menu" className={outlineButton}>
                View full menu
              </Link>
            </div>
          </div>
        </section>

        {/* Mantra */}
        <section id="about" className="bg-ember px-5 py-24 md:px-16 md:py-36">
          <div className="mx-auto max-w-7xl">
            <p className="eyebrow text-cream/70">
              <span lang="ja" className="font-jp normal-case tracking-normal">{restaurant.nameJapanese}</span> · The beauty of imperfection
            </p>
            <ol className="mt-12 space-y-4 md:space-y-6">
              {restaurant.mantra.map((line) => (
                <li key={line} className="font-display text-3xl font-black uppercase leading-[1.05] md:text-6xl">
                  {line}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Hours */}
        <section id="hours" className="bg-cream px-5 py-20 md:px-16 md:py-28">
          <div className="mx-auto w-full max-w-md bg-ink p-7 text-cream shadow-[0_24px_60px_rgb(18_8_9/0.18)] md:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-coral">Opening hours</p>
                <h2 className="mt-3 font-display text-2xl font-black uppercase leading-none md:text-3xl">
                  Open every day
                </h2>
              </div>
              <span lang="ja" aria-hidden="true" className="font-jp text-2xl text-ember">
                {restaurant.nameJapanese}
              </span>
            </div>
            <dl className="mt-7 divide-y divide-cream/10 border-y border-cream/10">
              {hours.map((rule) => (
                <div key={rule.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
                  <dt className="text-sm font-medium uppercase tracking-wide">{rule.label}</dt>
                  <dd className="text-sm text-cream/70">{rule.description}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <OpenStatus tone="dark" />
            </div>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" className="bg-ink px-5 py-24 md:px-16 md:py-32">
          <div className="mx-auto max-w-7xl">
            <p className="eyebrow text-coral">Visit &amp; reservations</p>
            <h2 className="mt-6 max-w-4xl font-display text-3xl font-black uppercase leading-tight md:text-5xl">
              Lower lobby, The Federal Palace Hotel
            </h2>
            <div className="mt-16 grid gap-12 border-t border-cream/15 pt-12 md:grid-cols-3">
              <div>
                <h3 className="eyebrow text-cream/60">Address</h3>
                <address className="mt-4 text-lg not-italic leading-snug">
                  {address.line1}
                  <br />
                  {address.locality}, {address.city}
                </address>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-6 ${outlineButton}`}
                >
                  Get directions
                </a>
              </div>
              <div>
                <h3 className="eyebrow text-cream/60">Reservations</h3>
                <a href={`tel:${phone.tel}`} className="mt-4 block font-display text-2xl font-black hover:text-coral">
                  {phone.display}
                </a>
                <Link
                  href="/reserve"
                  className="mt-5 inline-block rounded-full bg-ember px-6 py-3 text-sm uppercase tracking-[0.12em] transition-opacity hover:opacity-85"
                >
                  Book online
                </Link>
              </div>
              <div>
                <h3 className="eyebrow text-cream/60">Follow</h3>
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block font-display text-2xl font-black hover:text-coral"
                >
                  {instagram.handle}
                </a>
                <p className="mt-3 text-sm text-cream/70">Menus, moments and what’s new.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
