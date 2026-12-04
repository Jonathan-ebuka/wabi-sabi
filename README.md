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
| `src/lib/menu.ts` | **Placeholder** dishes: `featuredDishes` (homepage showcase) and `menuSections` (the `/menu` page). Replace with the real menu and set `isSampleMenu = false` to remove the "sample menu" notice. |
| `src/lib/media.ts` | Hero photo slots. Put photos in `public/images/` and set each `src`. |
| `src/lib/reservations.ts` | Booking rules (party size, 2-month window, 30-min slots, 1-hour lead time), validation, WhatsApp message. |
| `src/app/reserve/` | The `/reserve` page and the server action that emails each request. |
| `src/lib/hours.ts` | "Open now" logic, evaluated in Lagos time (`Africa/Lagos`). |
| `src/app/page.tsx` | The page: hero with the giant cropped "WABI", food showcase, mantra, hours, visit, footer. |
| `src/app/menu/` | The full menu page: category jump links, priced list, dietary tags. |
| `src/components/` | Top bar with the wordmark (`TopBar`, `Logo`), mobile pill navigation (Menu · Reserve), page preloader (侘寂 intro on the first visit of a browser session, then the bars mark between pages), giant cropped word, dish switcher, photo frame, footer, open-status badge. |
| `public/logo-wordmark.svg`, `public/logo-mark.svg` | Standalone logo files (vector, transparent background). |
| `src/app/globals.css` | Palette (cream, ink, ember red, coral) and the ceramic-plate placeholder. |

## Reservations

Guests book at `/reserve` in five steps: guests → date → time → details → review. When they press **Send reservation request**:

1. **Email:** the server emails the request to the restaurant via [Resend](https://resend.com). The guest's email, if given, is set as the reply-to address.
2. **WhatsApp:** WhatsApp opens with the booking already filled in for 0707 131 3131. The guest taps Send.

Each request has a reference such as `WS-7KQ2M` in both the email and the WhatsApp message. Requests are not stored anywhere else, and a table is only confirmed once the restaurant replies.

### Turning on reservation emails

1. Create a free account at resend.com and an API key.
2. In Vercel → Project → Settings → Environment Variables, add:
   - `RESEND_API_KEY`: the key
   - `RESERVATION_EMAIL_TO`: the inbox that receives bookings (comma-separate several)
   - `RESERVATION_EMAIL_FROM` (optional): e.g. `Wabi Sabi Reservations <reservations@yourdomain.com>`. The domain must be verified in Resend. Without it, Resend's test sender is used, which only delivers to the Resend account owner's own email.
3. Redeploy.

Until these are set, bookings still work through WhatsApp, and the confirmation screen asks the guest to tap Send there.

Online slots run from opening time to the `lastSeating` time in `src/lib/restaurant.ts`, currently 10:00 PM every day. Change it to match the kitchen.

## Adding photos

Every image spot shows a branded placeholder until a photo is supplied:

1. Copy the photo into `public/images/`, e.g. `public/images/hero-portrait.jpg`.
2. Set `src: "/images/hero-portrait.jpg"` for that slot in `src/lib/media.ts` (hero) or `src/lib/menu.ts` (dishes).

Dish photos work best as top-down shots on a round plate, cropped square.

Weekday dinner has no published closing time, so the site says "Dinner from 5:00 PM" — add a `closes` time in `restaurant.ts` once confirmed.
