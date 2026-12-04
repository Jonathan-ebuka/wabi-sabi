import Link from "next/link";
import { FoodShowcase } from "@/components/FoodShowcase";
import { OpenStatus } from "@/components/OpenStatus";
import { PhotoFrame } from "@/components/PhotoFrame";
import { SiteMenu } from "@/components/SiteMenu";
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

const heroLabels = ["Bold flavors", "Cozy evenings", "Victoria Island", "Lagos"];

function Hero() {
  return (
    <header className="relative overflow-hidden bg-cream text-ember">
      {/* Top bar */}
      <div className="relative z-20 grid grid-cols-3 items-start px-5 pt-5 md:px-16 md:pt-6">
        <PhotoFrame
          photo={heroPhotos.small}
          sizes="96px"
          priority
          className="relative size-14 md:size-21"
          placeholderClassName="bg-gradient-to-br from-coral to-ember-deep"
          placeholder={<span className="font-jp text-lg text-cream/90 md:text-2xl">侘</span>}
        />
        <div className="flex justify-center pt-1">
          <SiteMenu />
        </div>
        <Link
          href="/reserve"
          className="justify-self-end whitespace-nowrap pt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] underline underline-offset-4 md:text-base"
        >
          Reserve a table
        </Link>
      </div>

      {/* Center portrait, overlapping the giant word */}
      <PhotoFrame
        photo={heroPhotos.portrait}
        sizes="(max-width: 768px) 40vw, 20vw"
        priority
        className="rise absolute left-1/2 top-[26vw] z-10 aspect-[4/5] w-[30vw] -translate-x-1/2 md:top-[7.5vw] md:w-[20vw]"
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
        className="absolute right-16 top-[12.5vw] z-10 hidden size-[6.5vw] md:block"
        placeholderClassName="bg-gradient-to-tr from-coral via-[#f08a6a] to-coral"
      />

      {/* Label row */}
      <ul className="eyebrow relative z-0 mt-[32vw] text-[10px]! md:text-[0.6875rem]! flex justify-between px-5 md:mt-[14.5vw] md:px-16">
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
        <svg viewBox="0 0 1000 240" className="block w-full" aria-hidden="true">
          <text
            x="4"
            y="262"
            textLength="990"
            lengthAdjust="spacingAndGlyphs"
            className="fill-ink font-display"
            style={{ fontSize: 330, fontWeight: 900 }}
          >
            WABI
          </text>
        </svg>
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
        <section id="menu" className="bg-ink px-5 pb-28 pt-16 md:px-16 md:pb-36 md:pt-20">
          <div className="mx-auto max-w-7xl">
            <div className="md:ml-[25%]">
              <a
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm uppercase tracking-[0.12em] underline underline-offset-4"
              >
                Menu <span aria-hidden="true" className="ml-1 text-xs">↗</span>
              </a>
              <h2 className="mt-14 font-display text-4xl font-black uppercase leading-none md:text-6xl">
                First, the food
              </h2>
              <p className="mt-6 max-w-[17rem] text-sm leading-snug tracking-wide text-cream/80">
                {restaurant.tagline}
              </p>
            </div>
            <FoodShowcase dishes={featuredDishes} />
          </div>
        </section>

        {/* Mantra */}
        <section id="story" className="bg-ember px-5 py-24 md:px-16 md:py-36">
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
        <section id="hours" className="bg-cream px-5 py-24 text-ink md:px-16 md:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="eyebrow text-ember">Hours</p>
              <h2 className="mt-6 font-display text-4xl font-black uppercase leading-none md:text-5xl">
                Open every day
              </h2>
              <div className="mt-8">
                <OpenStatus />
              </div>
            </div>
            <dl className="divide-y divide-ink/15 border-y border-ink/15 md:col-span-6 md:col-start-7">
              {hours.map((rule) => (
                <div key={rule.label} className="flex flex-wrap items-baseline justify-between gap-4 py-7">
                  <dt className="text-lg font-medium uppercase tracking-wide">{rule.label}</dt>
                  <dd className="text-ink/70">{rule.description}</dd>
                </div>
              ))}
            </dl>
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
                  className="mt-5 inline-block text-sm uppercase tracking-[0.12em] underline underline-offset-4"
                >
                  Get directions <span aria-hidden="true">↗</span>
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

      <footer className="bg-ember px-5 py-8 md:px-16">
        <div className="eyebrow mx-auto flex max-w-7xl flex-col justify-between gap-3 md:flex-row">
          <p>
            <span lang="ja" className="font-jp normal-case tracking-normal">{restaurant.nameJapanese}</span>{" "}
            {restaurant.name} · {address.locality}, {address.city}
          </p>
          <p>Everything here is unforgettable.</p>
        </div>
      </footer>
    </>
  );
}
