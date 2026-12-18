/** Theme preference: stored in localStorage, applied as the `dark` class on <html>. Dark is the default. */
export type ThemePref = "dark" | "light" | "system";
export const THEME_KEY = "theme";

/** Runs inline in <head> before first paint so the page never flashes the wrong theme. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}")||"dark";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export function readTheme(): ThemePref {
  const t = typeof localStorage === "undefined" ? null : localStorage.getItem(THEME_KEY);
  return t === "light" || t === "system" ? t : "dark";
}

export function applyTheme(pref: ThemePref) {
  localStorage.setItem(THEME_KEY, pref);
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new Event("themechange"));
}
