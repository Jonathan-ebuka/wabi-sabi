import { Wordmark } from "@/components/Logo";
import { restaurant } from "@/lib/restaurant";

const { address, phone, instagram } = restaurant;

const link = "transition-colors hover:text-cream";

/**
 * Short footer on every page. On phones it leaves room at the bottom so the
 * floating navigation never covers it.
 */
export function SiteFooter() {
  return (
    <footer className="bg-ink px-5 pb-28 pt-8 text-xs text-cream/60 md:px-16 md:py-12 md:text-sm">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 text-center md:flex-row md:justify-between md:text-left">
        <Wordmark className="h-3 w-auto text-cream md:h-5" />
        <p>
          <span className="block md:inline">
            {address.line1}, {address.locality}
          </span>
          <span className="mx-2 hidden text-cream/25 md:inline">·</span>
          <a href={`tel:${phone.tel}`} className={link}>
            {phone.display}
          </a>
          <span className="mx-2 text-cream/25">·</span>
          <a href={instagram.url} target="_blank" rel="noopener noreferrer" className={link}>
            {instagram.handle}
          </a>
        </p>
        <p>© {restaurant.name}</p>
      </div>
    </footer>
  );
}
