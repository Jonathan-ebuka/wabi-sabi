import type { Metadata } from "next";
import Link from "next/link";
import { ReservationFlow } from "@/components/ReservationFlow";
import { hours, restaurant } from "@/lib/restaurant";

export const metadata: Metadata = {
  title: "Reserve a table",
  description: `Book a table at ${restaurant.name}, ${restaurant.address.line1}, ${restaurant.address.locality}, ${restaurant.address.city}.`,
};

export default function ReservePage() {
  return (
    <div className="flex min-h-svh flex-col bg-cream text-ink">
      <header className="flex items-center justify-between px-5 pt-5 md:px-16 md:pt-6">
        <Link href="/" className="flex items-baseline gap-3">
          <span lang="ja" className="font-jp text-xl text-ember">{restaurant.nameJapanese}</span>
          <span className="font-display text-lg font-black uppercase">{restaurant.name}</span>
        </Link>
        <a
          href={`tel:${restaurant.phone.tel}`}
          className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] text-ember underline underline-offset-4 md:text-sm"
        >
          Or call {restaurant.phone.display}
        </a>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-12 px-5 pb-36 pt-14 md:px-16 md:pt-20 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <p className="eyebrow text-ember">Reservations</p>
          <h1 className="mt-5 font-display text-5xl font-black uppercase leading-[0.95] md:text-7xl lg:text-5xl xl:text-6xl">
            Reserve a table
          </h1>
          <p className="mt-6 max-w-sm leading-relaxed text-ink/70">{restaurant.tagline}</p>
          <dl className="mt-10 hidden space-y-4 text-sm lg:block">
            {hours.map((rule) => (
              <div key={rule.label}>
                <dt className="eyebrow text-ink/60">{rule.label}</dt>
                <dd className="mt-1">{rule.description}</dd>
              </div>
            ))}
            <div>
              <dt className="eyebrow text-ink/60">Where</dt>
              <dd className="mt-1">
                {restaurant.address.line1}
                <br />
                {restaurant.address.locality}, {restaurant.address.city}
              </dd>
            </div>
          </dl>
        </aside>
        <div className="lg:col-span-8">
          <ReservationFlow />
        </div>
      </main>
    </div>
  );
}
