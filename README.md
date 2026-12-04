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
| `src/lib/restaurant.ts` | Restaurant details: name, address, phone, Instagram, hours, taglines. |
| `src/lib/menu.ts` | **Placeholder** dishes for the "First, the food" showcase — replace with the real menu. |
| `src/lib/media.ts` | Hero photo slots. Put photos in `public/images/` and set each `src`. |
| `src/lib/hours.ts` | "Open now" logic, evaluated in Lagos time (`Africa/Lagos`). |
| `src/app/page.tsx` | The page: hero with the giant cropped "WABI", food showcase, mantra, hours, visit, footer. |
| `src/components/` | Full-screen menu overlay, dish switcher, photo frame (with placeholder), open-status badge. |
| `src/app/globals.css` | Palette (cream, ink, ember red, coral) and the ceramic-plate placeholder. |

## Adding photos

Every image spot shows a branded placeholder until a photo is supplied:

1. Copy the photo into `public/images/`, e.g. `public/images/hero-portrait.jpg`.
2. Set `src: "/images/hero-portrait.jpg"` for that slot in `src/lib/media.ts` (hero) or `src/lib/menu.ts` (dishes).

Dish photos work best as top-down shots on a round plate, cropped square.

Weekday dinner has no published closing time, so the site says "Dinner from 5:00 PM" — add a `closes` time in `restaurant.ts` once confirmed.
