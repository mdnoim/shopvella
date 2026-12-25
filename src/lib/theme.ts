export const THEME_KEY = "shopvella.theme.v1";
export type Theme = "violet" | "sky";

export const DEFAULT_THEME: Theme = "sky";

/** Runs before the first paint, so the saved colours never flash. Also reads ?theme=violet. */
export const themeScript = `try{var k="${THEME_KEY}",q=new URLSearchParams(location.search).get("theme");if(q==="sky"||q==="violet")localStorage.setItem(k,JSON.stringify(q));if(localStorage.getItem(k)==='"violet"')document.documentElement.dataset.theme="violet"}catch(e){}`;
