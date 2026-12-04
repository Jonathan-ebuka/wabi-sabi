"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/#about", label: "About" },
  { href: "/menu", label: "Menu" },
] as const;

/** Floating pill navigation pinned to the bottom of the screen on every page. */
export function BottomNav() {
  const pathname = usePathname();
  const booking = pathname.startsWith("/reserve");

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 z-40 flex justify-center px-4"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
    >
      <ul className="flex items-center gap-1 rounded-full bg-[#151313]/90 p-1.5 shadow-[0_10px_40px_rgb(0_0_0/0.35)] ring-1 ring-white/5 backdrop-blur-md">
        {links.map((link) => {
          const current = link.href === "/menu" && pathname.startsWith("/menu");
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`block rounded-full px-5 py-3 text-[15px] transition-colors md:px-6 ${
                  current ? "text-white" : "text-white/55 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
        <li>
          <Link
            href="/reserve"
            aria-current={booking ? "page" : undefined}
            className={`flex items-center gap-4 rounded-full px-5 py-3 text-[15px] text-white transition-colors md:px-6 ${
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
