// Plain (server-safe) module: the root layout inlines this before the page paints.
// It must NOT live in a "use client" file, or the server would get a placeholder instead of the text.

/** Sets night mode before paint, so there is no white flash at night. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('kth-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;
