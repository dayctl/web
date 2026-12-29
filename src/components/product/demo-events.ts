/** The visitor picked a theme on the page; every demo on it follows. */
export const THEME_CHOSEN = "dayctl:theme-chosen";
/** The demo changed its theme, by the page or from inside the application. */
export const THEME_SHOWN = "dayctl:theme-shown";

export const announceTheme = (type: string, theme: string) =>
  document.dispatchEvent(new CustomEvent(type, { detail: theme }));

export const onTheme = (type: string, use: (theme: string) => void) =>
  document.addEventListener(type, (event) => use((event as CustomEvent<string>).detail));
