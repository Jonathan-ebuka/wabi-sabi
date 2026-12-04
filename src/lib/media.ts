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
  one: { src: null, alt: "Wabi Sabi photo 1" },
  two: { src: null, alt: "Wabi Sabi photo 2" },
  three: { src: null, alt: "Wabi Sabi photo 3" },
  four: { src: null, alt: "Wabi Sabi photo 4" },
  five: { src: null, alt: "Wabi Sabi photo 5" },
} satisfies Record<string, Photo>;
