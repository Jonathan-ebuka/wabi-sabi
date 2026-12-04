/**
 * Photography slots used across the site.
 *
 * Drop real photos into /public/images and set `src` (e.g. "/images/hero-portrait.jpg").
 * While `src` is null, a styled placeholder is shown in the same frame.
 */
export type Photo = {
  src: string | null;
  alt: string;
  /** A cut-out on a transparent background: shown whole (not cropped) where the frame allows. */
  cutout?: boolean;
};

export const heroPhotos = {
  portrait: { src: null, alt: "A guest enjoying a dish at Wabi Sabi" },
  small: { src: null, alt: "Close-up of a dish being served" },
  detail: { src: null, alt: "Detail of a plated dish" },
} satisfies Record<string, Photo>;

/** The five photos set between the lines of the mantra (homepage "about" section). */
export const mantraPhotos = {
  one: { src: "/images/mantra/gyoza.webp", alt: "Gyoza on a wooden tray with two dipping sauces and chopsticks, on a red table" },
  two: { src: "/images/mantra/ramen-bowl.webp", alt: "A bowl of ramen with chashu, soft eggs, nori and spring onion", cutout: true },
  three: { src: "/images/mantra/nigiri.webp", alt: "A piece of prawn nigiri held in black chopsticks", cutout: true },
  four: { src: "/images/mantra/ramen.webp", alt: "A bowl of ramen on a red circle, with the words 杯の幸せ beneath" },
  five: { src: "/images/mantra/roll.webp", alt: "A sushi roll in chopsticks, dripping with sauce", cutout: true },
} satisfies Record<string, Photo>;
