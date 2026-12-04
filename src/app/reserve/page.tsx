import type { Metadata } from "next";
import { ReservationFlow } from "@/components/ReservationFlow";
import { PhoneIcon } from "@/components/Icons";
import { ScrollTopBar } from "@/components/ScrollTopBar";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";
import { hours, restaurant } from "@/lib/restaurant";

export const metadata: Metadata = {
  title: "Reserve a table",
  description: `Book a table at ${restaurant.name}, ${restaurant.address.line1}, ${restaurant.address.locality}, ${restaurant.address.city}.`,
};

export default function ReservePage() {
  return (
    <div className="flex min-h-svh flex-col bg-cream text-ink">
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
        {/* Floats in while scrolling down, fades away when scrolling stops or goes up */}
        <ScrollTopBar>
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
        </ScrollTopBar>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-12 px-5 pb-16 pt-14 md:pb-20 md:px-16 md:pt-20 grid-cols-1 lg:grid-cols-12">
        <aside className="min-w-0 lg:col-span-4" data-reveal>
          <h1 className="font-display text-5xl font-black uppercase leading-[0.95] md:text-7xl lg:text-5xl xl:text-6xl">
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
        <div className="min-w-0 lg:col-span-8">
          <ReservationFlow />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
