import { restaurant } from "@/lib/restaurant";

/** Footer with extra bottom room on phones so the floating navigation never covers it. */
export function SiteFooter() {
  return (
    <footer className="bg-ember px-5 pb-32 pt-8 md:pb-8 md:px-16">
      <div className="eyebrow mx-auto flex max-w-7xl flex-col justify-between gap-3 md:flex-row">
        <p>
          <span lang="ja" className="font-jp normal-case tracking-normal">{restaurant.nameJapanese}</span>{" "}
          {restaurant.name} · {restaurant.address.locality}, {restaurant.address.city}
        </p>
        <p>Everything here is unforgettable.</p>
      </div>
    </footer>
  );
}
