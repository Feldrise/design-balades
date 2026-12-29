/** The folder the site is served from, before every address written by hand. */
export const BASE = process.env.BEL_CHEMIN ?? ''

export const at = (path: string) => `${BASE}${path}`
