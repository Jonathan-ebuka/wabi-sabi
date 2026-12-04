/**
 * Intro flag. An inline script in the root layout sets `data-intro` on <html>
 * before first paint, so CSS shows the intro (not the bars loader) without a
 * flash. The intro plays on every full page load (first visit or refresh) and
 * is skipped for visitors who prefer reduced motion.
 *
 * It also stops the browser from restoring the old scroll position on refresh,
 * so every page starts afresh from the top (links to a #section still jump there).
 */
export const introScript = `try{history.scrollRestoration="manual";if(!location.hash){scrollTo(0,0)}}catch(e){}try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","")}}catch(e){}`;
