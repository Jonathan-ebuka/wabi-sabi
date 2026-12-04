export const restaurant = {
  name: "Wabi Sabi",
  nameJapanese: "侘寂",
  category: "Restaurant",
  instagram: {
    handle: "@wabisabilagos",
    url: "https://www.instagram.com/wabisabilagos/",
  },
  address: {
    line1: "Lower Lobby, The Federal Palace Hotel",
    locality: "Victoria Island",
    city: "Lagos",
    country: "Nigeria",
    countryCode: "NG",
  },
  phone: {
    display: "0707 131 3131",
    tel: "+2347071313131",
  },
  /** International format without "+", as wa.me expects. */
  whatsapp: "2347071313131",
  timeZone: "Africa/Lagos",
  tagline: "Seven days of bold flavors and cozy evenings. Come hungry.",
  mantra: [
    "Nothing here is perfect.",
    "Something here is extraordinary.",
    "Everything here is unforgettable.",
  ],
} as const;

/** Opening hours. Days: 0 = Sunday … 6 = Saturday. Times are 24h "HH:MM" in Lagos time. */
export type HoursRule = {
  label: string;
  days: readonly number[];
  opens: string;
  closes: string | null; // null = closes at end of service (not published)
  /** Latest table time offered online. Adjust to the kitchen's real last seating. */
  lastSeating: string;
  description: string;
};

export const hours: readonly HoursRule[] = [
  {
    label: "Monday – Friday",
    days: [1, 2, 3, 4, 5],
    opens: "17:00",
    closes: null,
    lastSeating: "22:00",
    description: "Dinner from 5:00 PM",
  },
  {
    label: "Saturday & Sunday",
    days: [6, 0],
    opens: "12:00",
    closes: "23:00",
    lastSeating: "22:00",
    description: "All day, 12:00 PM – 11:00 PM",
  },
];

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${restaurant.address.line1}, ${restaurant.address.locality}, ${restaurant.address.city}`,
)}`;
