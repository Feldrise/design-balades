/** The colours written by hand in a line of HTML, CSS, XML or JSON, except those of the design system. */
export function colorsWritten(line: string, ours: ReadonlySet<string> = new Set()): string[] {
  const hexes = [...line.matchAll(/(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi)].map((match) => match[0])
  const full = (hex: string) => (hex.length === 4 ? `#${[...hex.slice(1)].map((digit) => digit + digit).join('')}` : hex).toUpperCase()
  const functions = [...line.matchAll(/\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch)a?\([^)]*\)/gi)].map((match) => match[0])
  return [...hexes.filter((hex) => !ours.has(full(hex))), ...functions]
}
