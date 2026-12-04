"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/reserve", label: "Reserve" },
] as const;

/**
 * Floating pill pinned to the bottom of the screen on phones only. It always
 * offers the two pages you're not on; the second is the highlighted action.
 *   Home → Menu · Reserve   Menu → Home · Reserve   Reserve → Home · Menu
 */
export function BottomNav() {
  const pathname = usePathname();
  const current = pathname.startsWith("/menu") ? "/menu" : pathname.startsWith("/reserve") ? "/reserve" : "/";
  const [first, second] = pages.filter((p) => p.href !== current);

  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 z-40 flex justify-center px-4 md:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
    >
      <ul className="flex items-center gap-1 rounded-full bg-[#151313]/90 p-1.5 shadow-[0_10px_40px_rgb(0_0_0/0.35)] ring-1 ring-white/5 backdrop-blur-md">
        <li>
          <Link
            href={first.href}
            className="block rounded-full px-6 py-3 text-[15px] text-white/60 transition-colors hover:text-white"
          >
            {first.label}
          </Link>
        </li>
        <li>
          <Link
            href={second.href}
            className={`flex items-center gap-4 rounded-full px-6 py-3 text-[15px] text-white transition-colors ${
              second.href === "/reserve" ? "bg-ember hover:bg-ember/85" : "bg-white/12 hover:bg-white/20"
            }`}
          >
            {second.label}
            {second.href === "/reserve" && (
              <span aria-hidden="true" className="text-lg leading-none">
                +
              </span>
            )}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
