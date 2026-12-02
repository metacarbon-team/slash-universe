// Shared by the review pages (server) and the theme switcher (client).
// The theme goes on <html>, so menus, popovers and dialogs, which render at
// the end of <body>, flip with the page.

export const THEME_KEY = "ds-theme";

/** Inline script that applies the saved choice before first paint, so dark never flashes light. */
export const applySavedTheme = `(function(){try{var c=localStorage.getItem("${THEME_KEY}");var d=c==="dark"||(c==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;
