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

/** Dark info card used for opening hours and visit details. */
const card =
  "flex flex-col bg-ink p-7 text-cream shadow-[0_24px_60px_rgb(18_8_9/0.18)] md:p-9";

const smallOutlineButton =
  "inline-flex items-center justify-center rounded-full border border-cream/40 px-5 py-2.5 text-xs uppercase tracking-[0.12em] transition-colors hover:border-cream hover:bg-cream hover:text-ink";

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
        data-parallax="0.6"
        placeholderClassName="bg-gradient-to-br from-coral to-ember-deep"
        placeholder={<span className="font-jp text-2xl text-cream/90">侘</span>}
      />

      {/* Center portrait, overlapping the giant word */}
      <PhotoFrame
        photo={heroPhotos.portrait}
        sizes="(max-width: 768px) 40vw, 20vw"
        priority
        className="fade-in absolute left-1/2 top-[34vw] z-10 aspect-[4/5] w-[30vw] -translate-x-1/2 md:top-[12.5vw] md:w-[20vw]"
        data-parallax="0.18"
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
        data-parallax="1"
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
            <div className="md:ml-[25%]" data-reveal>
              <h2 className="font-display text-4xl font-black uppercase leading-none md:text-6xl">
                First, the food
              </h2>
              <p className="mt-6 max-w-[17rem] text-sm leading-snug tracking-wide text-cream/80">
                {restaurant.tagline}
              </p>
            </div>
            <FoodShowcase dishes={featuredDishes} />
            {/* Phones: menu button at the end of the section (desktop shows it beside the featured dish) */}
            <div className="mt-14 flex justify-center md:hidden">
              <Link href="/menu" className={outlineButton}>
                View full menu
              </Link>
            </div>
          </div>
        </section>

        {/* Mantra */}
        <section id="about" className="overflow-hidden bg-ember px-5 py-24 md:px-16 md:py-36">
          <div className="mx-auto max-w-7xl">
            <p className="eyebrow text-cream/70" data-reveal>
              <span lang="ja" className="font-jp normal-case tracking-normal">{restaurant.nameJapanese}</span> · The beauty of imperfection
            </p>
            <ol className="mt-12 space-y-4 md:space-y-6" data-reveal-stagger>
              {restaurant.mantra.map((line, i) => (
                <li key={line} data-drift={i % 2 ? "-6" : "6"} className="font-display text-3xl font-black uppercase leading-[1.05] md:text-6xl">
                  {line}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Hours */}
        {/* Opening hours + Visit: two cards, side by side on larger screens */}
        <section className="bg-cream px-5 py-20 md:px-16 md:py-28">
          <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2 md:gap-8" data-reveal-stagger>
            <article id="hours" className={card}>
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
              <div className="mt-auto flex justify-center pt-6">
                <OpenStatus tone="dark" />
              </div>
            </article>

            <article id="visit" className={card}>
              <p className="eyebrow text-coral">Visit &amp; reservations</p>
              <h2 className="mt-3 font-display text-2xl font-black uppercase leading-none md:text-3xl">Find us</h2>
              <dl className="mt-7 divide-y divide-cream/10 border-y border-cream/10">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
                  <dt className="text-sm font-medium uppercase tracking-wide">Address</dt>
                  <dd className="text-sm text-cream/70 sm:text-right">
                    <address className="not-italic">
                      {address.line1}
                      <br />
                      {address.locality}, {address.city}
                    </address>
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
                  <dt className="text-sm font-medium uppercase tracking-wide">Reservations</dt>
                  <dd className="text-sm">
                    <a href={`tel:${phone.tel}`} className="text-cream/70 underline-offset-4 hover:text-cream hover:underline">
                      {phone.display}
                    </a>
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
                  <dt className="text-sm font-medium uppercase tracking-wide">Instagram</dt>
                  <dd className="text-sm">
                    <a
                      href={instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cream/70 underline-offset-4 hover:text-cream hover:underline"
                    >
                      {instagram.handle}
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap justify-center gap-3 pt-6">
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={smallOutlineButton}>
                  Get directions
                </a>
                <Link
                  href="/reserve"
                  className="inline-flex items-center justify-center rounded-full bg-ember px-5 py-2.5 text-xs uppercase tracking-[0.12em] transition-opacity hover:opacity-85"
                >
                  Book online
                </Link>
              </div>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
