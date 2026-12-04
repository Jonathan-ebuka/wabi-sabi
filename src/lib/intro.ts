/**
 * First-visit intro flag. An inline script in the root layout reads it before
 * first paint and sets `data-intro` on <html> when the intro should play, so CSS
 * shows the right loader without a flash. The intro plays once per browser
 * session and is skipped for visitors who prefer reduced motion.
 */
export const INTRO_STORAGE_KEY = "wabisabi:intro-seen";

export const introScript = `try{if(!sessionStorage.getItem(${JSON.stringify(
  INTRO_STORAGE_KEY,
)})&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","")}}catch(e){}`;
