// The Colline in an image: a mailbox cannot draw it. The curves have a single source, `composants/colline.css`, read here.
import { read, Refusal } from './repo.ts'

export const CURVES = ['page', 'montante', 'descendante'] as const
export type Curve = (typeof CURVES)[number]

type Point = [number, number]
/** From a point, by two others, to a last one: a cubic curve, in fractions of the width and of the height. */
type Piece = [Point, Point, Point, Point]

function piecesOf(curve: Curve): Piece[] {
  const [, shape] = new RegExp(`--colline-${curve}: shape\\(from ([^;]+)\\);`).exec(read('composants/colline.css')) ?? []
  const [start = '', ...steps] = (shape ?? '').split(', ')
  const points = (text: string) => [...text.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(([, x, y]): Point => [Number(x) / 100, Number(y) / 100])
  let [from] = points(start)
  const pieces: Piece[] = []
  for (const step of steps.filter((text) => text.startsWith('curve to'))) {
    const [to, one, two] = points(step)
    if (!from || !to || !one || !two) break
    pieces.push([from, one, two, to])
    from = to
  }
  if (pieces.length !== 2) throw new Refusal(`composants/colline.css : la courbe « ${curve} » ne se lit pas.`)
  return pieces
}

/** Its outline as the `d` of an SVG path: from edge to edge, filled down to `bottom`. */
export function hill(curve: Curve, { top, width, relief, bottom }: { top: number; width: number; relief: number; bottom: number }): string {
  const place = ([x, y]: Point) => `${(x * width).toFixed(1)} ${(top + y * relief).toFixed(1)}`
  const pieces = piecesOf(curve)
  return `M${place(pieces[0]![0])} ${pieces.map(([, one, two, to]) => `C${place(one)} ${place(two)} ${place(to)}`).join(' ')} V${bottom} H0 Z`
}

/** How far under its top the ground is, in fractions of the relief, at a fraction of the width: where a Personnage stands. */
export function groundAt(curve: Curve, x: number): number {
  const piece = piecesOf(curve).find(([from, , , to]) => x >= from[0] && x <= to[0])
  if (!piece) return 1
  const at = (axis: 0 | 1, t: number) => (1 - t) ** 3 * piece[0][axis] + 3 * (1 - t) ** 2 * t * piece[1][axis] + 3 * (1 - t) * t ** 2 * piece[2][axis] + t ** 3 * piece[3][axis]
  // The curve always goes forward: halving finds the place.
  let [low, high] = [0, 1]
  for (let step = 0; step < 20; step++) {
    const middle = (low + high) / 2
    if (at(0, middle) < x) low = middle
    else high = middle
  }
  return at(1, low)
}
