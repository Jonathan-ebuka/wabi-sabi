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
