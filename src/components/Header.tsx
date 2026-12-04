import { restaurant } from "@/lib/restaurant";

const links = [
  { href: "#philosophy", label: "Philosophy" },
  { href: "#hours", label: "Hours" },
  { href: "#visit", label: "Visit" },
];

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-washi/10 bg-sumi/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-baseline gap-3">
          <span className="font-jp text-lg text-kin">{restaurant.nameJapanese}</span>
          <span className="font-serif text-xl tracking-wide">{restaurant.name}</span>
        </a>
        <nav aria-label="Main" className="flex items-center gap-8 text-sm">
          <ul className="hidden gap-8 text-washi-dim sm:flex">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors hover:text-washi">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={`tel:${restaurant.phone.tel}`}
            className="rounded-full border border-kin/60 px-4 py-1.5 text-kin transition-colors hover:bg-kin hover:text-sumi"
          >
            Reserve
          </a>
        </nav>
      </div>
    </header>
  );
}
