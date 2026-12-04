import Link from "next/link";
import { Wordmark } from "@/components/Logo";

const linkBase =
  "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] underline-offset-4 hover:underline md:text-sm";

/**
 * Top navigation.
 * - Phones: wordmark top-left, About top-right. Menu and Reserve live in the
 *   floating pill at the bottom of the screen.
 * - Larger screens: About and Menu on the left, wordmark centred, Reserve on the right.
 */
export function TopBar({
  right,
  hideAboutOnMobile = false,
  tone = "light",
}: {
  right?: React.ReactNode;
  /** Hide the About link on phones (used on the reservation page, where Call takes its place). */
  hideAboutOnMobile?: boolean;
  /** "dark" for use on a dark background (cream logo and links). */
  tone?: "light" | "dark";
}) {
  const linkClass = `${linkBase} ${tone === "dark" ? "text-cream" : "text-ember"}`;
  return (
    <div className="relative z-20 flex items-center gap-6 px-5 pt-6 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 md:px-16 md:pt-8">
      {/* Phones: logo top-left. Larger screens: centred. */}
      <Link href="/" aria-label="Wabi Sabi home" className={`${tone === "dark" ? "text-cream" : "text-ink"} md:order-2`}>
        <Wordmark className="h-3.5 w-auto md:h-6" />
      </Link>
      {/* Phones: About top-right. Larger screens: About and Menu on the left. */}
      <nav aria-label="Primary" className="ml-auto flex gap-8 md:order-1 md:ml-0">
        <Link href="/#about" className={`${linkClass} ${hideAboutOnMobile ? "hidden md:inline" : ""}`}>
          About
        </Link>
        <Link href="/menu" className={`${linkClass} hidden md:inline`}>
          Menu
        </Link>
      </nav>
      {right ? (
        <div className="md:order-3 md:justify-self-end">{right}</div>
      ) : (
        <div className="hidden md:order-3 md:block md:justify-self-end">
          <Link href="/reserve" className={`${linkClass} underline`}>
            Reserve a table
          </Link>
        </div>
      )}
    </div>
  );
}
