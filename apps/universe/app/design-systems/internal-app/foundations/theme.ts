// Shared by the page (server) and the theme switcher (client).

export const ROOT_ID = "foundations-root";
export const THEME_KEY = "ds-theme";

/** Inline script that applies the saved choice before first paint, so dark never flashes light. */
export const applySavedTheme = `(function(){try{var c=localStorage.getItem("${THEME_KEY}");var d=c==="dark"||(c==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.getElementById("${ROOT_ID}").setAttribute("data-theme","dark")}catch(e){}})()`;
