/**
 * Intro flag. An inline script in the root layout sets `data-intro` on <html>
 * before first paint, so CSS shows the intro (not the bars loader) without a
 * flash. The intro plays on every full page load (first visit or refresh) and
 * is skipped for visitors who prefer reduced motion.
 */
export const introScript = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","")}}catch(e){}`;
