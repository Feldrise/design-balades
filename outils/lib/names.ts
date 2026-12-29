// One name, spelt as each language spells it: `couleur-texte-second`, `couleurTexteSecond`, `CouleurTexteSecond`.
export const pascal = (name: string) => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter: string) => letter.toUpperCase())
export const camel = (name: string) => pascal(name).replace(/^./, (letter) => letter.toLowerCase())
