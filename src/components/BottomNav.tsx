"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Floating pill with Menu and Book now, pinned to the bottom of the screen on phones only. */
export function BottomNav() {
  const pathname = usePathname();
  const onMenu = pathname.startsWith("/menu");
  const booking = pathname.startsWith("/reserve");

  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 z-40 flex justify-center px-4 md:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
    >
      <ul className="flex items-center gap-1 rounded-full bg-[#151313]/90 p-1.5 shadow-[0_10px_40px_rgb(0_0_0/0.35)] ring-1 ring-white/5 backdrop-blur-md">
        <li>
          <Link
            href="/menu"
            aria-current={onMenu ? "page" : undefined}
            className={`block rounded-full px-6 py-3 text-[15px] transition-colors ${
              onMenu ? "text-white" : "text-white/60 hover:text-white"
            }`}
          >
            Menu
          </Link>
        </li>
        <li>
          <Link
            href="/reserve"
            aria-current={booking ? "page" : undefined}
            className={`flex items-center gap-4 rounded-full px-6 py-3 text-[15px] text-white transition-colors ${
              booking ? "bg-ember" : "bg-white/12 hover:bg-white/20"
            }`}
          >
            Book now
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
