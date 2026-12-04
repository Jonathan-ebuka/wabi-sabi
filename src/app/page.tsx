import { Enso } from "@/components/Enso";
import { Header } from "@/components/Header";
import { OpenStatus } from "@/components/OpenStatus";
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

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Header />

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="relative flex min-h-svh items-center overflow-hidden px-6 pt-16">
          <Enso className="pointer-events-none absolute right-[-6rem] top-1/2 hidden w-[38rem] max-w-none -translate-y-1/2 text-washi/[0.07] md:block lg:right-0" />
          <div className="relative mx-auto grid w-full max-w-6xl gap-12 md:grid-cols-[auto_1fr] md:items-center">
            <p
              lang="ja"
              className="rise font-jp text-7xl leading-none text-kin md:text-9xl md:[writing-mode:vertical-rl]"
            >
              {restaurant.nameJapanese}
            </p>
            <div className="max-w-2xl">
              <p className="rise text-xs uppercase tracking-[0.4em] text-washi-dim [animation-delay:150ms]">
                {restaurant.category} · {address.locality}, {address.city}
              </p>
              <h1 className="rise mt-5 font-serif text-6xl font-light leading-[0.95] tracking-tight md:text-8xl [animation-delay:250ms]">
                {restaurant.name}
              </h1>
              <p className="rise mt-8 max-w-lg font-serif text-2xl italic leading-snug text-washi/85 md:text-3xl [animation-delay:400ms]">
                {restaurant.tagline}
              </p>
              <div className="rise mt-10 flex flex-wrap items-center gap-4 [animation-delay:550ms]">
                <a
                  href={`tel:${phone.tel}`}
                  className="rounded-full bg-kin px-7 py-3 text-sm font-medium text-sumi transition-opacity hover:opacity-85"
                >
                  Reserve · {phone.display}
                </a>
                <a
                  href="#visit"
                  className="rounded-full border border-washi/25 px-7 py-3 text-sm transition-colors hover:border-washi/60"
                >
                  Find us
                </a>
              </div>
              <div className="rise mt-10 [animation-delay:700ms]">
                <OpenStatus />
              </div>
            </div>
          </div>
        </section>

        {/* Mantra */}
        <section id="philosophy" className="border-y border-washi/10 bg-sumi-soft px-6 py-28 md:py-40">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs uppercase tracking-[0.4em] text-kin">
              <span lang="ja" className="font-jp tracking-normal">侘寂</span> · the beauty of imperfection
            </p>
            <ol className="mt-12 space-y-6 md:space-y-8">
              {restaurant.mantra.map((line, i) => (
                <li
                  key={line}
                  className="font-serif text-4xl font-light leading-tight md:text-6xl"
                  style={{ opacity: 0.55 + i * 0.225 }}
                >
                  {i === 1 ? (
                    <>
                      Something here is <em className="text-kin">extraordinary.</em>
                    </>
                  ) : (
                    line
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-16 max-w-xl leading-relaxed text-washi-dim">
              Wabi-sabi finds beauty in what is weathered, uneven and honest — the
              cracked bowl mended with gold, the candle burned low, the table that
              stays long after the plates are cleared. That is the evening we
              set for you.
            </p>
          </div>
        </section>

        {/* Hours */}
        <section id="hours" className="px-6 py-28 md:py-36">
          <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-kin">Hours</p>
              <h2 className="mt-5 font-serif text-5xl font-light md:text-6xl">
                Open every day.
              </h2>
              <p className="mt-6 max-w-sm leading-relaxed text-washi-dim">
                Seven days of bold flavors and cozy evenings. Come hungry.
              </p>
            </div>
            <dl className="divide-y divide-washi/10 border-y border-washi/10">
              {hours.map((rule) => (
                <div key={rule.label} className="flex flex-wrap items-baseline justify-between gap-4 py-8">
                  <dt className="font-serif text-2xl">{rule.label}</dt>
                  <dd className="text-washi-dim">{rule.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" className="bg-washi px-6 py-28 text-sumi md:py-36">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs uppercase tracking-[0.4em] text-clay">Visit &amp; reservations</p>
            <h2 className="mt-5 max-w-3xl font-serif text-5xl font-light leading-tight md:text-6xl">
              Find us in the lower lobby of The Federal Palace Hotel.
            </h2>
            <div className="mt-16 grid gap-12 border-t border-sumi/15 pt-12 md:grid-cols-3">
              <div>
                <h3 className="text-xs uppercase tracking-[0.3em] text-sumi/60">Address</h3>
                <address className="mt-4 font-serif text-2xl not-italic leading-snug">
                  {address.line1}
                  <br />
                  {address.locality}, {address.city}
                </address>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block border-b border-clay text-sm text-clay hover:border-sumi hover:text-sumi"
                >
                  Get directions ↗
                </a>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-[0.3em] text-sumi/60">Reservations</h3>
                <a href={`tel:${phone.tel}`} className="mt-4 block font-serif text-3xl hover:text-clay">
                  {phone.display}
                </a>
                <p className="mt-3 text-sm text-sumi/70">Call ahead to book your table.</p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-[0.3em] text-sumi/60">Follow</h3>
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block font-serif text-3xl hover:text-clay"
                >
                  {instagram.handle}
                </a>
                <p className="mt-3 text-sm text-sumi/70">Menus, moments and what’s new on Instagram.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-12 text-sm text-washi-dim">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 md:flex-row md:items-center">
          <p>
            <span lang="ja" className="font-jp text-kin">{restaurant.nameJapanese}</span>{" "}
            {restaurant.name} · {address.locality}, {address.city}
          </p>
          <p className="font-serif text-base italic">Everything here is unforgettable.</p>
        </div>
      </footer>
    </>
  );
}
