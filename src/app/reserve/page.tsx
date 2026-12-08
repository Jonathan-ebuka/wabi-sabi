import type { Metadata } from "next";
import { getBookingCalendar } from "@/lib/flair";
import { ReservationFlow } from "@/components/ReservationFlow";
import { PhoneIcon } from "@/components/Icons";
import { TopBar } from "@/components/TopBar";
import { hours, restaurant } from "@/lib/restaurant";

export const metadata: Metadata = {
  title: "Reserve a table",
  description: `Book a table at ${restaurant.name}, ${restaurant.address.line1}, ${restaurant.address.locality}, ${restaurant.address.city}.`,
};

export default async function ReservePage() {
  // Closed days and full times from Flair (null until Flair is connected).
  const calendar = await getBookingCalendar();

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-cream text-ink">
      <header>
        <TopBar
          hideAboutOnMobile
          right={
            <a
              href={`tel:${restaurant.phone.tel}`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ember px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ember transition-colors hover:bg-ember hover:text-cream md:text-xs"
            >
              <PhoneIcon className="size-3.5" />
              <span className="md:hidden">Call</span>
              <span className="hidden md:inline">Call {restaurant.phone.display}</span>
            </a>
          }
        />
      </header>

      {/* A still page: it fits the screen and the page itself never scrolls.
          If a booking step is taller than the space left, only that step scrolls. */}
      <main className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 px-5 pt-6 md:gap-10 md:px-16 md:pt-8 lg:grid-cols-12 lg:grid-rows-1 lg:gap-12">
        <aside className="min-w-0 lg:col-span-4" data-reveal>
          <h1 className="font-display text-xl font-black uppercase leading-[0.95] text-ember md:text-5xl md:text-ink xl:text-6xl">
            Reserve a table
          </h1>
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
        <div data-lenis-prevent className="no-scrollbar min-h-0 min-w-0 overflow-y-auto overscroll-contain pb-24 md:pb-6 lg:col-span-8">
          <ReservationFlow calendar={calendar} />
        </div>
      </main>

    </div>
  );
}
