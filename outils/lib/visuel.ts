// A visual of Montrer in a browser: its picture, and what can be measured on it. The blocking rules make an error, what is
// only good to know makes a note.
import jsQR from 'jsqr'
import { type Browser, chromium, type Page } from 'playwright'
import sharp from 'sharp'
import { contrast, hexOf, isLarge, ratioText, thresholdOf } from './contrast.ts'
import type { Report } from './controls.ts'
import { exists, read, Refusal, ROOT } from './repo.ts'
import { serve } from './server.ts'

/** What an export needs of a `modele.json`. */
export interface Visual {
  slug: string
  /** `modeles/story`, `productions/ma-balade`. */
  folder: string
  /** The support, in the names of the inventory. */
  support: string
  /** The cut size on paper, in mm. */
  papier?: [number, number]
  /** The size of the picture for a screen. */
  pixels?: [number, number]
  /** A layout that takes much ink: one printed poster in five at most. */
  rare?: boolean
}

/** From a name of `modeles/`, or from a folder made after one. */
export function readVisual(name: string): Visual {
  const folder = (name.includes('/') ? name : `modeles/${name}`).replace(/\/+$/, '')
  if (!/^(modeles|productions)\/[a-z0-9-]+$/.test(folder) || !exists(`${folder}/index.html`) || !exists(`${folder}/modele.json`))
    throw new Refusal(`${name} : donner un Modèle de modeles/, ou un dossier de productions/ fait d’après lui, avec index.html et modele.json.`)
  const { support, papier, pixels, rare } = JSON.parse(read(`${folder}/modele.json`)) as Omit<Visual, 'slug' | 'folder'>
  if (!papier && !pixels) throw new Refusal(`${folder}/modele.json : dire sa taille, « papier » en mm ou « pixels ».`)
  return { slug: folder.split('/')[1] ?? '', folder, support, papier, pixels, rare }
}

/** A browser and this repository served to it, for the time of `use`. */
export async function withStudio<T>(use: (studio: { browser: Browser; origin: string }) => Promise<T>): Promise<T> {
  const { origin, close } = await serve(ROOT)
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb'] })
  try {
    return await use({ browser, origin })
  } finally {
    await browser.close()
    close()
  }
}
export type Studio = Parameters<Parameters<typeof withStudio>[0]>[0]

export async function open({ browser, origin }: Studio, visual: Visual, size: { width: number; height: number }): Promise<Page> {
  const page = await browser.newPage({ viewport: size, reducedMotion: 'reduce', locale: 'fr-FR' })
  const absent: string[] = []
  page.on('response', (response) => {
    if (response.status() >= 400) absent.push(decodeURIComponent(new URL(response.url()).pathname.slice(1)))
  })
  await page.goto(`${origin}/${visual.folder}/index.html`, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  if (absent.length > 0) throw new Refusal(`${visual.folder} : fichier absent, ${absent.join(', ')}`)
  if ((await page.locator('.bel-visuel').count()) !== 1) throw new Refusal(`${visual.folder}/index.html : il faut un seul « bel-visuel ».`)
  return page
}

const french = (value: number, digits = 1) => value.toFixed(digits).replace('.', ',').replace(/,0+$/, '')

/** Reads the QR code of a picture, and says how wide it is in pixels, margin excluded. */
export async function readCode(image: Buffer): Promise<{ address: string; width: number } | undefined> {
  const { data, info } = await sharp(image).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const code = jsQR(new Uint8ClampedArray(data), info.width, info.height)
  if (!code) return undefined
  const { topLeftCorner: from, topRightCorner: to } = code.location
  return { address: code.data, width: Math.hypot(to.x - from.x, to.y - from.y) }
}

export async function checkCode(page: Page, image: Buffer, pixelsPerMm?: number): Promise<Report> {
  const announced = await page.evaluate(() => ({ codes: [...document.querySelectorAll<HTMLElement>('[data-qr]')].map((code) => code.dataset.qr ?? ''), text: document.body.textContent?.replace(/\s+/g, ' ') ?? '' }))
  const [address, ...others] = announced.codes
  if (address === undefined) return { errors: [] }
  if (others.length > 0) return { errors: ['un visuel n’a qu’un QR code'] }
  const code = await readCode(image)
  if (!code) return { errors: ['QR code illisible dans le fichier produit'] }
  const errors: string[] = []
  if (code.address !== address) errors.push(`le QR code mène à ${code.address}, la page annonce ${address} (data-qr)`)
  if (!announced.text.includes(code.address.replace(/^https:\/\//, ''))) errors.push(`l’adresse du QR code n’est pas écrite : ${code.address.replace(/^https:\/\//, '')}`)
  const width = pixelsPerMm && code.width / pixelsPerMm
  if (width && width < 30) errors.push(`QR code de ${french(width)} mm, il en faut 30`)
  return { errors, notes: [`QR code lu dans le fichier : ${code.address}${width ? `, ${Math.round(width)} mm` : ''}`] }
}

type Box = { x: number; y: number; width: number; height: number }
interface Written {
  text: string
  /** In hundredths of the width of the visual. */
  size: number
  bold: boolean
  practical: boolean
  title: boolean
  color: string
  /** Its lines, in pixels from the corner of the visual. */
  boxes: Box[]
  outside: boolean
  over?: string
}
interface Pictured {
  file: string
  /** Pixels of the file for a hundredth of the width of the visual. */
  density: number
}

/** What the page says of itself, in hundredths of its width. */
const look = (page: Page) =>
  page.evaluate(() => {
    const visual = document.querySelector('.bel-visuel') as HTMLElement
    const frame = visual.getBoundingClientRect()
    const unit = frame.width / 100
    // What is cut must not be a word: 5 mm on an A3, a little less than two hundredths.
    const margin = 1.7 * unit
    const blocks = new Map<Element, { text: string; rects: DOMRect[] }>()
    const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT)
    const texts: { text: string; element: Element; rects: DOMRect[] }[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement
      if (!node.textContent?.trim() || !element?.checkVisibility()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const rects = [...range.getClientRects()]
      const block = element.closest('h1, h2, h3, p, li, div') ?? element
      const known = blocks.get(block) ?? { text: '', rects: [] }
      known.text = `${known.text} ${node.textContent.trim()}`.trim()
      known.rects.push(...rects)
      blocks.set(block, known)
      texts.push({ text: node.textContent.trim(), element, rects })
    }
    const solid = [...visual.querySelectorAll('.bel-visuel__logo, [data-qr]')].map((image) => ({ text: image.getAttribute('alt') ?? '', rects: [image.getBoundingClientRect()] }))
    const crosses = (a: DOMRect, b: DOMRect) => {
      // The boxes of two lines may touch: letters only fill the middle of theirs.
      const inner = (rect: DOMRect) => ({ left: rect.left, right: rect.right, top: rect.top + rect.height * 0.2, bottom: rect.bottom - rect.height * 0.2 })
      const [c, d] = [inner(a), inner(b)]
      return c.left < d.right && d.left < c.right && c.top < d.bottom && d.top < c.bottom
    }
    // Above its letters, the box of a line is empty: a very large title may stand near the edge.
    const written = texts.map(({ text, element, rects }) => {
      const style = getComputedStyle(element)
      element.setAttribute('data-ecrit', '')
      const block = element.closest('h1, h2, h3, p, li, div') ?? element
      const others = [...[...blocks].filter(([other]) => other !== block && !other.contains(block) && !block.contains(other)).map(([, other]) => other), ...solid]
      return {
        text: blocks.get(block)?.text ?? text,
        own: text,
        size: Number.parseFloat(style.fontSize) / unit,
        bold: Number(style.fontWeight) >= 700,
        practical: element.closest('.bel-pratique') !== null,
        color: style.color,
        title: element.closest('.bel-titre') !== null,
        boxes: rects.map((rect) => ({ x: rect.left - frame.left, y: rect.top - frame.top, width: rect.width, height: rect.height })),
        outside: rects.some((rect) => rect.left < frame.left + margin || rect.right > frame.right - margin || rect.top + rect.height * 0.15 < frame.top + margin || rect.bottom > frame.bottom - margin),
        over: others.find((other) => other.rects.some((rect) => rects.some((mine) => crosses(mine, rect))))?.text,
      }
    })
    const pictures = [...visual.querySelectorAll('img')]
      .filter((image) => !/\.svg$/.test(new URL(image.src).pathname))
      .map((image) => ({
        file: decodeURIComponent(new URL(image.src).pathname.slice(1)),
        density: Math.min(image.naturalWidth / (image.offsetWidth / unit), image.naturalHeight / (image.offsetHeight / unit)),
      }))
    return { written: written.map(({ own, ...rest }) => ({ ...rest, text: rest.outside || rest.over ? rest.text : own })), pictures }
  }) as Promise<{ written: Written[]; pictures: Pictured[] }>

/** A colour that no photo and no value has: it tells the letters from what is around them. */
const LETTERS = '#ff00ff'

/** What is really behind the letters of each text, read on the picture: a flat colour, a photo, or an animal in front of them. */
async function behind(page: Page, written: Written[]): Promise<{ ratio: number; hidden: number; flat: boolean }[]> {
  const shoot = async (css: string) => {
    const style = await page.addStyleTag({ content: css })
    const shot = await page.locator('.bel-visuel').screenshot()
    await style.evaluate((element: Element) => element.remove())
    return sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  }
  const painted = (color: string) => `.bel-visuel, .bel-visuel * { color: ${color} !important }`
  const ground = await shoot(painted('transparent'))
  const seen = await shoot(painted(LETTERS))
  const whole = await shoot(`${painted(LETTERS)} .bel-visuel * { visibility: hidden !important } .bel-visuel [data-ecrit] { visibility: visible !important }`)
  const { width, height } = ground.info
  // Only the heart of a letter: its edge is mixed with what is around it, and a browser does not smooth it twice the same way.
  const isLetter = (data: Buffer, at: number, margin: number) => (data[at] ?? 0) > 255 - margin && (data[at + 1] ?? 255) < margin && (data[at + 2] ?? 0) > 255 - margin
  const ratios = new Map<string, number>()
  return written.map(({ color, boxes }) => {
    const own = hexOf(color)
    const under = new Map<string, number>()
    let [all, shown] = [0, 0]
    for (const box of boxes)
      for (let y = Math.max(0, Math.floor(box.y)); y < Math.min(height, box.y + box.height); y++)
        for (let x = Math.max(0, Math.floor(box.x)); x < Math.min(width, box.x + box.width); x++) {
          const at = (y * width + x) * 3
          if (!isLetter(whole.data, at, 20)) continue
          all++
          if (!isLetter(seen.data, at, 90)) continue
          shown++
          const hex = `#${ground.data.toString('hex', at, at + 3)}`
          under.set(hex, (under.get(hex) ?? 0) + 1)
        }
    const ratioOf = (hex: string) => {
      const key = own + hex
      const known = ratios.get(key) ?? contrast(own, hex)
      ratios.set(key, known)
      return known
    }
    // The worst place, but for one pixel in a hundred: a grain of a photo hides no letter.
    let left = shown / 100
    let ratio = 1
    for (const [hex, count] of [...under].sort((a, b) => ratioOf(a[0]) - ratioOf(b[0]))) {
      ratio = ratioOf(hex)
      left -= count
      if (left < 0) break
    }
    const most = Math.max(0, ...under.values())
    return { ratio, hidden: all === 0 ? 0 : 1 - shown / all, flat: most >= shown * 0.95 }
  })
}

/** An animal may pass in front of a title: beyond this, the word is no longer read at a glance. */
const HIDDEN = 0.2

/** The photos that show something one eats, and no guide named to learn it with (Fiche « Les règles »). */
function eaten(written: Written[], pictures: Pictured[]): string[] {
  const text = written.map((one) => one.text).join(' ')
  if (/\bguides?\b/i.test(text)) return []
  return pictures
    .filter(({ file }) => {
      const card = file.replace(/\.[a-z]+$/, '.json')
      return exists(card) && (JSON.parse(read(card)) as { comestible?: boolean }).comestible === true
    })
    .map(({ file }) => `${file} montre un sujet qui se mange : écrire qu’on l’apprend avec un guide`)
}

/** The phone on which a publication is read. */
const PHONE = 390

/** The rules that can be measured on the page itself: sizes, contrasts, what is cut or covered, and how fine each photo is. */
export async function inspect(page: Page, visual: Visual, resolution?: { minimum: number; visee: number }): Promise<Report> {
  const { written, pictures } = await look(page)
  const grounds = await behind(page, written)
  const errors = eaten(written, pictures)
  const notes: string[] = []
  const { papier, pixels } = visual
  // An A3 is read from afar, a smaller paper is held in the hand (Fiche « Les règles »).
  const least = (text: Written) => (papier ? (text.practical && Math.max(...papier) >= 420 ? 18 : 9) : text.practical ? 16 : 14)
  const size = (text: Written) => (papier ? ((text.size * papier[0]) / 100) * (72 / 25.4) : (text.size * PHONE) / 100)
  const unit = papier ? 'points' : 'px sur un téléphone'
  for (const [index, text] of written.entries()) {
    const name = `« ${text.text.replace(/\s+/g, ' ')} »`
    if (size(text) < least(text) - 0.05) errors.push(`${name} : ${french(size(text))} ${unit}, il en faut ${least(text)}`)
    const large = papier ? size(text) >= 18 || (text.bold && size(text) >= 14) : isLarge(size(text), text.bold)
    const needed = thresholdOf({ large, practical: text.practical })
    const { ratio, hidden, flat } = grounds[index] ?? { ratio: 1, hidden: 0, flat: true }
    if (ratio < needed) errors.push(`${name} : contraste de ${ratioText(ratio)}, il en faut ${french(needed)}`)
    if (text.practical && !flat) errors.push(`${name} est écrit sur une photo, ou à cheval sur deux couleurs : date, lieu et prix vont sur un seul aplat`)
    if (hidden > 0.01) {
      const share = `${name} : ${Math.ceil(hidden * 100)} % caché`
      if (!text.title || text.practical) errors.push(`${share}, rien ne passe devant une information`)
      else if (hidden > HIDDEN) errors.push(`${share}, le titre ne se lit plus d’un coup d’œil`)
      else notes.push(`${share} par une image`)
    }
    if (text.outside) errors.push(`${name} sort du cadre, ou touche son bord`)
    if (text.over) errors.push(`${name} passe sur « ${text.over} »`)
  }
  if (papier && !written.some((text) => text.practical)) errors.push('aucune date ni lieu : les infos pratiques portent la classe « bel-pratique »')
  for (const { file, density } of pictures) {
    if (papier) {
      const dpi = Math.round((density * 100) / (papier[0] / 25.4))
      const wanted = resolution ?? { minimum: 150, visee: 300 }
      notes.push(`${file} : ${dpi} points par pouce, ${dpi < wanted.minimum ? `trop petite : il en faut ${wanted.minimum}, ${wanted.visee} au mieux` : dpi < wanted.visee ? `suffisant, ${wanted.visee} au mieux` : 'bien'}`)
    } else if (pixels) {
      const enlarged = pixels[0] / 100 / density
      if (enlarged > 1.05) notes.push(`${file} : trop petite, agrandie ${french(enlarged)} fois`)
    }
  }
  return { errors: [...new Set(errors)], notes }
}

/** The picture for a screen, in sRGB, as large as it will be published. */
export async function picture(studio: Studio, visual: Visual): Promise<{ png: Buffer; report: Report }> {
  const [width, height] = visual.pixels ?? [1080, Math.round((1080 * (visual.papier?.[1] ?? 1)) / (visual.papier?.[0] ?? 1))]
  const page = await open(studio, visual, { width, height })
  const shot = await page.locator('.bel-visuel').screenshot()
  const png = await sharp(shot).withIccProfile('srgb').png({ compressionLevel: 9 }).toBuffer()
  const measured = await inspect(page, visual)
  const code = await checkCode(page, png)
  await page.close()
  return { png, report: { errors: [...measured.errors, ...code.errors], notes: [...(measured.notes ?? []), ...(code.notes ?? [])] } }
}

