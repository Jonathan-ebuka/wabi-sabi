import Link from "next/link";
import { Wordmark } from "@/components/Logo";

const linkClass =
  "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-ember underline-offset-4 hover:underline md:text-sm";

/**
 * Top navigation: About (and Menu on larger screens) on the left, the wordmark
 * in the middle, and Reserve on the right. On phones, Menu and Reserve live in
 * the floating pill at the bottom of the screen instead.
 */
export function TopBar({ right }: { right?: React.ReactNode }) {
  return (
    <div className="relative z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 pt-6 md:px-16 md:pt-8">
      <nav aria-label="Primary" className="flex gap-8">
        <Link href="/#about" className={linkClass}>
          About
        </Link>
        <Link href="/menu" className={`${linkClass} hidden md:inline`}>
          Menu
        </Link>
      </nav>
      <Link href="/" aria-label="Wabi Sabi home" className="text-ink">
        <Wordmark className="h-3.5 w-auto md:h-6" />
      </Link>
      <div className="justify-self-end">
        {right ?? (
          <Link href="/reserve" className={`${linkClass} hidden underline md:inline`}>
            Reserve a table
          </Link>
        )}
      </div>
    </div>
  );
}
