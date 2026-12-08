import type { Photo } from "./media";

export type Dish = {
  id: string;
  name: string;
  notes: string[];
  photo: Photo;
};

/**
 * Dishes in the homepage "First, the food" showcase. Photos are cut-outs on a
 * transparent background (public/images/dishes). Names and notes describe what
 * is in each photo: confirm them against the real menu.
 */
export const featuredDishes: Dish[] = [
  {
    id: "gyoza",
    name: "Gyoza",
    notes: ["Pan-fried", "Spring onion", "Two dips"],
    photo: {
      src: "/images/dishes/gyoza.webp",
      alt: "Pan-fried gyoza on a wooden tray with two dipping sauces, chopsticks and a red chilli on a bamboo mat",
      cutout: true,
    },
  },
  {
    id: "fish",
    name: "Whole Grilled Fish",
    notes: ["Golden broth", "Green beans"],
    photo: {
      src: "/images/dishes/fish.webp",
      alt: "A whole grilled fish in golden broth, topped with green beans, on an oval plate",
      cutout: true,
    },
  },
  {
    id: "peach",
    name: "Caramelised Peach",
    notes: ["Whipped cream", "Toasted almonds", "Basil"],
    photo: {
      src: "/images/dishes/peach.webp",
      alt: "Caramelised peach slices with whipped cream, toasted almonds and basil on a cream plate",
      cutout: true,
    },
  },
];

// ---------------------------------------------------------------------------
// Full menu (the /menu page)
// ---------------------------------------------------------------------------

export type DietaryTag = "V" | "VG" | "GF" | "Spicy";

export const dietaryLabels: Record<DietaryTag, string> = {
  V: "Vegetarian",
  VG: "Vegan",
  GF: "Gluten-free",
  Spicy: "Spicy",
};

export type MenuItem = {
  name: string;
  /** URL-friendly id, used for analytics ("menu:<slug>"). Made from the name if not set. */
  slug?: string;
  description: string;
  /** Price in naira. */
  price: number;
  tags?: DietaryTag[];
  /** A cut-out photo of the dish (transparent background), shown beside it. */
  photo?: string;
  photoAlt?: string;
  /** The usual price, crossed out, while the dish is on sale in Flair. */
  wasPrice?: number;
};

export type MenuSection = {
  id: string;
  title: string;
  note?: string;
  items: MenuItem[];
};

/**
 * SAMPLE MENU — every dish and price below is a placeholder to show the layout,
 * and some photos are reused across dishes. Replace with Wabi Sabi's real menu
 * and photos before launch.
 */
const img = (name: string) => `/images/menu/${name}.webp`;

export const menuSections: MenuSection[] = [
  {
    id: "small-plates",
    title: "Small plates",
    note: "To share, or not.",
    items: [
      { name: "Prawn gyoza", description: "Pan-fried / Black vinegar / Chilli oil", price: 14000, tags: ["Spicy"], photo: "/images/dishes/gyoza.webp" },
      { name: "Tomato miso soup", description: "Silken tofu / Herbs", price: 8500, tags: ["VG"], photo: img("tomato-soup") },
      { name: "Coconut chicken soup", description: "Mushroom / Lemongrass / Coriander", price: 11000, tags: ["GF"], photo: img("coconut-soup") },
    ],
  },
  {
    id: "raw",
    title: "Sushi & raw",
    items: [
      { name: "Ebi nigiri", description: "Sweet prawn / Sushi rice / Two pieces", price: 9500, photo: "/images/mantra/nigiri.webp" },
      { name: "Wabi roll", description: "Crab / Tuna / Cucumber / Unagi glaze", price: 18500, photo: "/images/mantra/roll.webp" },
      { name: "Salmon nigiri", description: "Two pieces / Fresh wasabi", price: 11000, tags: ["GF"], photo: "/images/mantra/nigiri.webp" },
      { name: "Spicy tuna roll", description: "Tuna / Chilli mayo / Spring onion", price: 17000, tags: ["Spicy"], photo: "/images/mantra/roll.webp" },
    ],
  },
  {
    id: "mains",
    title: "Mains",
    items: [
      { name: "Tonkotsu ramen", description: "Chashu / Soft egg / Nori / Spring onion", price: 22000, photo: "/images/mantra/ramen-bowl.webp" },
      { name: "Shoyu ramen", description: "Soy broth / Pork belly / Soft egg", price: 21000, photo: img("shoyu-ramen") },
      { name: "Spicy miso ramen", description: "Chilli broth / Soft egg / Sesame", price: 21000, tags: ["Spicy"], photo: img("spicy-ramen") },
      { name: "Katsudon", description: "Pork cutlet / Egg / Rice", price: 19000, photo: img("katsudon") },
      { name: "Beef bibimbap", description: "Rice / Fried egg / Greens / Gochujang", price: 20000, tags: ["Spicy"], photo: img("bibimbap") },
      { name: "Braised short rib", description: "Soy glaze / Root vegetables", price: 42000, tags: ["GF"], photo: img("short-rib") },
      { name: "Whole grilled fish", description: "Golden broth / Green beans", price: 38000, tags: ["GF"], photo: "/images/dishes/fish.webp" },
    ],
  },
  {
    id: "sides",
    title: "Sides",
    items: [
      { name: "Miso soup", description: "Tofu / Herbs", price: 5000, tags: ["VG", "GF"], photo: img("tomato-soup") },
      { name: "Vegetable bibimbap", description: "Rice / Greens / Pickles", price: 12000, tags: ["V"], photo: img("bibimbap") },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    items: [
      { name: "Caramelised peach", description: "Whipped cream / Toasted almonds / Basil", price: 11000, tags: ["V"], photo: "/images/dishes/peach.webp" },
      { name: "Peach & matcha", description: "Matcha cream / Almond crumb", price: 12000, tags: ["V"], photo: "/images/dishes/peach.webp" },
    ],
  },
  {
    id: "drinks",
    title: "Drinks",
    items: [
      { name: "Yuzu lemonade", description: "Lemon / Yuzu / Rosemary", price: 7500, tags: ["VG", "GF"], photo: img("lemonade") },
      { name: "Citrus spritz", description: "Grapefruit / Orange / Lime / Soda", price: 9500, tags: ["VG", "GF"], photo: img("citrus-spritz") },
      { name: "Cherry soda", description: "Cherry / Orange / Soda", price: 6500, tags: ["VG", "GF"], photo: img("cherry-soda") },
    ],
  },
];

const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });
export const formatPrice = (price: number) => `₦${naira.format(price)}`;

/** Tags a dish counts as for filtering: vegan dishes are vegetarian too. */
export function filterTags(tags: DietaryTag[] = []): string {
  const all = new Set<string>(tags);
  if (all.has("VG")) all.add("V");
  return [...all].join(" ");
}

/** "Tonkotsu ramen" → "tonkotsu-ramen". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
