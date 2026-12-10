/**
 * Flair: the dashboard where Wabi Sabi edits its menu and receives bookings.
 * SERVER ONLY — this file uses the site's secret key. Never import it from a
 * "use client" file.
 *
 * Content is cached with the tags Flair sends to /api/flair when something is
 * published ("flair", "flair:<list key>"), so the site refreshes within seconds.
 *
 * Until FLAIR_SECRET_KEY and FLAIR_URL are set, the site keeps using the sample
 * menu in lib/menu.ts, so nothing breaks before the keys are added.
 */
import { createFlair, type FlairCalendar, type FlairEntry, type FlairImage } from "@flair/sdk/server";
import { cacheLife, cacheTag } from "next/cache";
import { type DietaryTag, type MenuItem, type MenuSection, menuSections as sampleMenu, slugify } from "@/lib/menu";

/** The list keys and field names in Flair. Change them here if yours differ. */
export const FLAIR_LISTS = {
  /** One entry per dish. */
  menuItems: "menu-items",
  /** One entry per menu section (title, note); dishes point to these. */
  menuSections: "menu-sections",
} as const;

/** Prefix for analytics: each dish is tracked as "menu:<slug>". */
export const FLAIR_ITEM_PREFIX = "menu";

/** Fields of a "menu-items" entry in Flair. */
export type FlairMenuItem = {
  name: string;
  slug?: string;
  description?: string;
  /** Price in naira. */
  price?: number;
  /** Reference to a "menu-sections" entry: Flair returns that entry's id. */
  section?: string | { id: string } | null;
  /** Any of: V / Vegetarian, VG / Vegan, GF / Gluten-free, Spicy. */
  tags?: string[] | string;
  photo?: FlairImage | null;
};

/** Fields of a "menu-sections" entry in Flair. */
export type FlairMenuSection = {
  title: string;
  note?: string;
};

// Trimmed, so a stray space pasted into Vercel can't break the connection.
const secretKey = process.env.FLAIR_SECRET_KEY?.trim() ?? "";
const baseUrl = process.env.FLAIR_URL?.trim() ?? "";

export const flairEnabled = Boolean(secretKey && baseUrl);

function client() {
  return createFlair({ secretKey, baseUrl });
}

// Cached until Flair's webhook clears the matching tag.
async function cachedCollection<T extends object>(key: string): Promise<FlairEntry<T>[]> {
  "use cache";
  cacheLife("max");
  cacheTag("flair", `flair:${key}`);
  return client().getCollection<T>(key);
}

async function cachedCalendar(): Promise<FlairCalendar> {
  "use cache";
  cacheLife("max");
  cacheTag("flair", "flair:calendar");
  return client().getCalendar();
}

const tagAliases: Record<string, DietaryTag> = {
  v: "V",
  vegetarian: "V",
  vg: "VG",
  vegan: "VG",
  gf: "GF",
  "gluten-free": "GF",
  "gluten free": "GF",
  glutenfree: "GF",
  spicy: "Spicy",
};

function toTags(value: FlairMenuItem["tags"]): DietaryTag[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const tags = list.map((t) => tagAliases[t.trim().toLowerCase()]).filter((t): t is DietaryTag => Boolean(t));
  return [...new Set(tags)];
}

function toMenuItem(entry: FlairEntry<FlairMenuItem>): MenuItem {
  return {
    name: entry.name,
    slug: entry.slug || slugify(entry.name),
    description: entry.description ?? "",
    price: typeof entry.price === "number" ? entry.price : Number(entry.price) || 0,
    tags: toTags(entry.tags),
    photo: entry.photo?.url,
    photoAlt: entry.photo?.alt || entry.name,
    wasPrice: entry.onSale && entry.wasPrice ? entry.wasPrice : undefined,
  };
}

/**
 * Groups Flair's dishes under their sections. Each dish's "section" field holds
 * the id of a "menu-sections" entry; both lists keep the order set in Flair.
 */
function toSections(items: FlairEntry<FlairMenuItem>[], sections: FlairEntry<FlairMenuSection>[]): MenuSection[] {
  const used = new Set<string>();
  const byId = new Map<string, MenuSection>();
  const result: MenuSection[] = sections.map((s) => {
    // A readable anchor for the page (#mains), made unique if two titles match.
    let anchor = slugify(s.title) || s.id;
    if (used.has(anchor)) anchor = `${anchor}-${s.id}`;
    used.add(anchor);
    const section: MenuSection = { id: anchor, title: s.title, note: s.note || undefined, items: [] };
    byId.set(s.id, section);
    return section;
  });

  // Dishes whose section is missing or unpublished, listed at the end so none go missing.
  const other: MenuSection = { id: "more", title: "More", items: [] };
  for (const entry of items) {
    if (!entry.name) continue;
    const ref = typeof entry.section === "object" && entry.section ? entry.section.id : entry.section;
    (ref ? (byId.get(ref) ?? other) : other).items.push(toMenuItem(entry));
  }
  return [...result, other].filter((s) => s.items.length > 0);
}

/**
 * The menu. From Flair when it is connected (an empty list if nothing is
 * published or Flair can't be reached); otherwise the sample menu.
 */
export async function getMenu(): Promise<MenuSection[]> {
  if (!flairEnabled) return sampleMenu;
  try {
    const [items, sections] = await Promise.all([
      cachedCollection<FlairMenuItem>(FLAIR_LISTS.menuItems),
      cachedCollection<FlairMenuSection>(FLAIR_LISTS.menuSections),
    ]);
    const menu = toSections(items, sections);
    // Until dishes are added in Flair, keep showing our own menu.
    return menu.length > 0 ? menu : sampleMenu;
  } catch (error) {
    console.error("[flair] Could not load the menu:", error);
    return sampleMenu;
  }
}

/** Closed days, closed times and full slots for the booking calendar, or null without Flair. */
export async function getBookingCalendar(): Promise<FlairCalendar | null> {
  if (!flairEnabled) return null;
  try {
    return await cachedCalendar();
  } catch (error) {
    console.error("[flair] Could not load the booking calendar:", error);
    return null;
  }
}
