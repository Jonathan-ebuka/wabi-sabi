# Wabi Sabi (侘寂) — Lagos

Website for **Wabi Sabi**, a restaurant in the Lower Lobby of The Federal Palace Hotel, Victoria Island, Lagos.

> Seven days of bold flavors and cozy evenings. Come hungry.

Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Where things live

| Path | What |
| --- | --- |
| `src/lib/restaurant.ts` | All restaurant details: name, address, phone, Instagram, hours, taglines. Edit here to update the site. |
| `src/lib/hours.ts` | "Open now" logic, evaluated in Lagos time (`Africa/Lagos`). |
| `src/app/page.tsx` | The single-page site: hero, philosophy, hours, visit & reservations, plus schema.org `Restaurant` JSON-LD. |
| `src/components/` | Header, ensō illustration, live open-status badge. |
| `src/app/globals.css` | Palette (sumi ink, washi paper, kintsugi gold) and animations. |

Weekday dinner has no published closing time, so the site says "Dinner from 5:00 PM" rather than inventing one — add a `closes` time in `restaurant.ts` once it's confirmed.
