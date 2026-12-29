// The WCAG 2.2 contrast between two opaque colours, and the threshold each use asks for (Fiche Accessibilité).

/** What the colour is used for, and the ratio it needs. */
export const THRESHOLDS = {
  courant: 4.5,
  /** From 24 px, or 18.7 px in bold. */
  grand: 3,
  /** Date, place and price: read outside, in full sun. */
  pratique: 7,
  'pratique-grand': 4.5,
  /** The outline of a field, an icon alone. */
  graphique: 3,
} as const

export type Use = keyof typeof THRESHOLDS

/** The ratio that a text needs: `practical` for a date, a place or a price. */
export const thresholdOf = ({ large, practical }: { large: boolean; practical: boolean }) => THRESHOLDS[practical ? (large ? 'pratique-grand' : 'pratique') : large ? 'grand' : 'courant']

/** Large on a screen, in CSS pixels. */
export const isLarge = (pixels: number, bold: boolean) => pixels >= 24 || (bold && pixels >= 18.7)

export const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]

/** « rgb(11, 109, 20) », as a browser computes it, to « #0b6d14 ». */
export const hexOf = (color: string) => `#${(color.match(/[\d.]+/g) ?? []).slice(0, 3).map((part) => Math.round(Number(part)).toString(16).padStart(2, '0')).join('')}`

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

/** 3.498 → « 3,49 »: rounded down, so that a ratio never looks better than it is. */
export const ratioText = (ratio: number) => (Math.floor(ratio * 100) / 100).toFixed(2).replace('.', ',')
