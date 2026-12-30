// The image of a balade in the newsletter: its photo, a Colline in the colour of the text below, and a Personnage on it.
import { join } from 'node:path'
import sharp from 'sharp'
import { groundAt, hill } from './colline.ts'
import { exists, filesIn, Refusal, ROOT } from './repo.ts'
import { isColor, readValues } from './values.ts'

/** The width of a MailPoet e-mail, and the image twice as large, for a sharp screen. */
export const SIZE: [number, number] = [660, 360]
const SHARP = 2
const RELIEF = 84
/** Five of them, the header and the logo stay under the 500 Ko of a newsletter. */
const HEAVIEST = 90_000

/** In the order of the list, then again: the same as in the app (Fiche « Le Paysage »). */
export const COLORS = ['vert', 'vanille', 'menthe', 'vanille'] as const
export type PaysageColor = (typeof COLORS)[number]
export const colorAt = (place: number) => COLORS[place % COLORS.length] ?? 'vert'

/** For a balade without a photo: the sky and the hill far away, as in `composants/paysage.css`. */
const FAR: Record<PaysageColor, [string, string]> = { vert: ['vanille', 'menthe'], vanille: ['menthe', 'vert'], menthe: ['vanille', 'vert'] }

export const NO_PHOTO = 'sans-photo'

export interface Paysage {
  /** A name of `assets/photos`, a file, or nothing. */
  photo?: string
  personnage: string
  cote?: 'gauche' | 'droite'
}

/** A new pose or colour is a new file: a newsletter already sent keeps its image. */
export const paysageFile = ({ photo = NO_PHOTO, personnage, cote = 'droite' }: Paysage, color: PaysageColor) => {
  const name = (photo.split(/[\\/]/).pop() ?? '').replace(/\.[a-z]+$/i, '').normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase()
  return `${name}-${color}-${personnage}${cote === 'gauche' ? '-gauche' : ''}.jpg`
}

export function toPaysageColor(name: string): PaysageColor {
  const color = COLORS.find((one) => one === name)
  if (!color) throw new Refusal(`Couleur inconnue, ${name} : un Paysage est ${[...new Set(COLORS)].join(', ')}.`)
  return color
}

/** The image, and the times its photo had to be enlarged. */
export async function paysage({ photo, personnage, cote = 'droite' }: Paysage, color: PaysageColor): Promise<{ jpeg: Buffer; enlarged: number }> {
  const poses = filesIn('assets/personnages').flatMap((path) => /([^/]+)\.svg$/.exec(path)?.[1] ?? [])
  if (!poses.includes(personnage)) throw new Refusal(`Pose inconnue, ${personnage} : au choix, ${poses.join(', ')}.`)
  const colors = new Map(readValues().values.filter(isColor).map((value) => [value.key, value.hex]))
  const [width, height] = [SIZE[0] * SHARP, SIZE[1] * SHARP]
  const relief = RELIEF * SHARP
  // Two neighbours do not repeat each other: one goes up, the next goes down.
  const curve = color === 'vanille' ? 'descendante' : 'montante'
  const drawn = (shapes: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shapes}</svg>`)

  let enlarged = 1
  let ground: Buffer
  if (photo) {
    const path = exists(`assets/photos/${photo}.webp`) ? join(ROOT, `assets/photos/${photo}.webp`) : photo
    // Turned as the phone that took it says.
    const upright = await sharp(path).rotate().toBuffer({ resolveWithObject: true }).catch(() => {
      throw new Refusal(`Photo introuvable, ${photo} : donner un nom d’assets/photos, le chemin d’un fichier, ou « ${NO_PHOTO} ».`)
    })
    enlarged = Math.max(width / upright.info.width, height / upright.info.height)
    ground = await sharp(upright.data).resize(width, height, { fit: 'cover', position: 'attention' }).png().toBuffer()
  } else {
    const [sky, far] = FAR[color]
    ground = await sharp(drawn(`<rect width="100%" height="100%" fill="${colors.get(sky)}"/><path d="${hill('page', { top: height * 0.42, width, relief: relief * 1.3, bottom: height })}" fill="${colors.get(far)}"/>`)).png().toBuffer()
  }

  // Without a photo, the Personnage is all there is to see.
  const tall = Math.round((photo ? 0.36 : 0.58) * height * (personnage === 'couche' ? 0.6 : 1))
  const pose = sharp(join(ROOT, `assets/personnages/${personnage}.svg`), { density: 400 }).resize({ height: tall })
  // A pose looks to the right: on the right of the photo, it turns to what there is to see.
  const person = await (cote === 'droite' ? pose.flop() : pose).png().toBuffer({ resolveWithObject: true })
  const left = Math.round((cote === 'droite' ? 0.8 : 0.2) * width - person.info.width / 2)
  const feet = height - relief + groundAt(curve, cote === 'droite' ? 0.8 : 0.2) * relief + 14 * SHARP
  const image = await sharp(ground)
    .composite([
      { input: drawn(`<path d="${hill(curve, { top: height - relief, width, relief, bottom: height })}" fill="${colors.get(color)}"/>`) },
      { input: person.data, left, top: Math.round(Math.min(feet, height - 4) - tall) },
    ])
    .flatten()
    .png()
    .toBuffer()

  // Outlook reads no WebP. A JPEG rounds its colours: only a quality that keeps ours will do, or a line would show between
  // the image and the flat colour under it.
  const wanted = Buffer.from(colors.get(color)?.slice(1) ?? '', 'hex')
  for (let quality = 80; quality >= 38; quality -= 3) {
    const jpeg = await sharp(image).withIccProfile('srgb').jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer()
    if (jpeg.length > HEAVIEST) continue
    const corner = await sharp(jpeg).extract({ left: 0, top: height - 1, width: 1, height: 1 }).raw().toBuffer()
    if (corner.every((channel, index) => Math.abs(channel - (wanted[index] ?? 0)) <= 2)) return { jpeg, enlarged }
  }
  throw new Refusal(`${photo ?? NO_PHOTO} : l’image dépasse ${HEAVIEST / 1000} Ko, même serrée. Choisir une photo moins chargée.`)
}
