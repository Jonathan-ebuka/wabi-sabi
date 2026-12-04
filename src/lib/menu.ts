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
  description: string;
  /** Price in naira. */
  price: number;
  tags?: DietaryTag[];
  /** A cut-out photo of the dish (transparent background), shown beside it. */
  photo?: string;
};

export type MenuSection = {
  id: string;
  title: string;
  note?: string;
  items: MenuItem[];
};

/**
 * SAMPLE MENU — every dish and price below is a placeholder to show the layout.
 * Replace with Wabi Sabi's real menu before launch.
 */
export const menuSections: MenuSection[] = [
  {
    id: "small-plates",
    title: "Small plates",
    note: "To share, or not.",
    items: [
      { name: "Edamame", description: "Sea salt / Chilli / Lime", price: 8500, tags: ["VG", "GF"] },
      { name: "Prawn gyoza", description: "Pan-fried / Black vinegar / Chilli oil", price: 14000, tags: ["Spicy"], photo: "/images/dishes/gyoza.webp" },
      { name: "Crispy rice", description: "Spicy tuna / Jalapeño / Spring onion", price: 16500, tags: ["Spicy"] },
      { name: "Chicken karaage", description: "Yuzu mayo / Shichimi", price: 13000 },
    ],
  },
  {
    id: "raw",
    title: "Raw",
    items: [
      { name: "Ebi nigiri", description: "Sweet prawn / Sushi rice / Two pieces", price: 9500, photo: "/images/mantra/nigiri.webp" },
      { name: "Wabi roll", description: "Crab / Tuna / Cucumber / Unagi glaze", price: 18500, photo: "/images/mantra/roll.webp" },
      { name: "Yellowtail crudo", description: "Citrus ponzu / Spring onion / Chilli", price: 22000, tags: ["GF"] },
      { name: "Salmon sashimi", description: "Five slices / Fresh wasabi", price: 19000, tags: ["GF"] },
      { name: "Tuna tataki", description: "Seared / Garlic chips / Ponzu", price: 21000 },
    ],
  },
  {
    id: "mains",
    title: "Mains",
    items: [
      { name: "Tonkotsu ramen", description: "Chashu / Soft egg / Nori / Spring onion", price: 22000, photo: "/images/mantra/ramen-bowl.webp" },
      { name: "Whole grilled fish", description: "Golden broth / Green beans", price: 38000, tags: ["GF"], photo: "/images/dishes/fish.webp" },
      { name: "Black cod", description: "Miso glaze / Pickled ginger", price: 45000 },
      { name: "Wagyu striploin", description: "Charcoal grilled / Wasabi butter", price: 65000, tags: ["GF"] },
      { name: "Chicken teriyaki", description: "Grilled thigh / Sesame / Rice", price: 24000 },
      { name: "Mushroom udon", description: "Wild mushrooms / Truffle dashi", price: 18000, tags: ["V"] },
    ],
  },
  {
    id: "sides",
    title: "Sides",
    items: [
      { name: "Steamed rice", description: "Short grain", price: 4000, tags: ["VG", "GF"] },
      { name: "Charred greens", description: "Garlic / Soy butter", price: 6500, tags: ["V"] },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    items: [
      { name: "Caramelised peach", description: "Whipped cream / Toasted almonds / Basil", price: 11000, tags: ["V"], photo: "/images/dishes/peach.webp" },
      { name: "Matcha cheesecake", description: "White chocolate / Berries", price: 12000, tags: ["V"] },
      { name: "Yuzu sorbet", description: "Three scoops", price: 9000, tags: ["VG", "GF"] },
    ],
  },
  {
    id: "drinks",
    title: "Drinks",
    items: [
      { name: "Yuzu spritz", description: "Yuzu / Soda / Mint", price: 9500, tags: ["VG"] },
      { name: "Lychee cooler", description: "Lychee / Lime / Ginger", price: 8500, tags: ["VG"] },
      { name: "Iced green tea", description: "Cold brewed", price: 5000, tags: ["VG"] },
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
