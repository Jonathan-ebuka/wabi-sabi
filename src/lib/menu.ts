import type { Photo } from "./media";

export type Dish = {
  id: string;
  name: string;
  notes: string[];
  photo: Photo;
};

/**
 * PLACEHOLDER dishes — replace with Wabi Sabi's real menu items and photos.
 * The site shows these in the "First, the food" showcase.
 */
export const featuredDishes: Dish[] = [
  {
    id: "signature",
    name: "Chef’s Signature",
    notes: ["Ingredients", "coming soon"],
    photo: { src: null, alt: "Chef’s signature dish" },
  },
  {
    id: "favourite",
    name: "House Favourite",
    notes: ["Ingredients", "coming soon"],
    photo: { src: null, alt: "House favourite dish" },
  },
  {
    id: "sweet",
    name: "Sweet Finish",
    notes: ["Ingredients", "coming soon"],
    photo: { src: null, alt: "Dessert" },
  },
];
