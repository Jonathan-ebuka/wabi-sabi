"use client";

import { useEffect, useState } from "react";
import { restaurant } from "@/lib/restaurant";

const links = [
  { href: "#menu", label: "Menu" },
  { href: "#story", label: "Story" },
  { href: "#hours", label: "Hours" },
  { href: "#visit", label: "Visit" },
  { href: "/reserve", label: "Reserve" },
];

/** The three-line menu button and its full-screen navigation overlay. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label="Open menu"
        className="group flex h-8 w-12 flex-col justify-center gap-[5px] text-ember"
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className="block h-px w-full bg-current transition-transform group-hover:scale-x-75" />
        ))}
      </button>

      <div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        hidden={!open}
        className="fixed inset-0 z-50 bg-ember text-cream"
      >
        <div className="mx-auto flex h-full max-w-7xl flex-col px-6 py-6 md:px-16">
          <div className="flex items-center justify-between">
            <span className="font-jp text-xl">{restaurant.nameJapanese}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="eyebrow underline underline-offset-4"
            >
              Close
            </button>
          </div>
          <nav className="flex flex-1 items-center">
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="font-display text-5xl font-black uppercase leading-tight transition-opacity hover:opacity-60 md:text-8xl"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="eyebrow flex flex-wrap justify-between gap-4">
            <a href={`tel:${restaurant.phone.tel}`}>Call · {restaurant.phone.display}</a>
            <a href={restaurant.instagram.url} target="_blank" rel="noopener noreferrer">
              {restaurant.instagram.handle}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
