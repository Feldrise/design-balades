// From a page to a file for a printer: the PDF of the browser, its flat colours turned into the inks of the values, black
// text and drawings in black alone, its photos converted by Ghostscript, then the boxes the printer cuts by.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { cmyk, decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFString } from 'pdf-lib'
import sharp from 'sharp'
import type { Report } from './controls.ts'
import { launch } from './launch.ts'
import { printed } from './print.ts'
import { exists, filesIn, read, Refusal, ROOT } from './repo.ts'
import { readValues } from './values.ts'
import { checkCode, inspect, open, type Studio, type Visual } from './visuel.ts'

/** What changes from one printer to another: `imprimeurs/<nom>.json`. */
export interface Printer {
  nom: string
  /** In mm, on each side. */
  fondPerdu: number
  profil: string
  condition: string
  polices: 'incorporees' | 'traces'
  traitsDeCoupe: boolean
  /** In dots per inch: what is too little for a photo, and what is best. */
  resolution: { minimum: number; visee: number }
}

export function readPrinter(name: string): Printer {
  const path = `imprimeurs/${name}.json`
  const known = filesIn('imprimeurs').map((file) => file.slice('imprimeurs/'.length, -'.json'.length))
  if (!known.includes(name)) throw new Refusal(`Imprimeur inconnu : ${name}. Connus : ${known.join(', ')}.`)
  const printer = JSON.parse(read(path)) as Printer
  if (!(printer.fondPerdu >= 0) || !exists(printer.profil) || !['incorporees', 'traces'].includes(printer.polices) || typeof printer.traitsDeCoupe !== 'boolean' || !printer.resolution)
    throw new Refusal(`${path} : il faut « fondPerdu » en mm, un « profil » présent, « polices » (incorporees ou traces), « traitsDeCoupe » et « resolution ».`)
  return printer
}

const POINTS = 72 / 25.4
/** Around the bleed, the room for the crop marks. */
const MARKS = { room: 8, length: 5 }

/** Darker than this and without a tint: text, outlines and the drawings, printed in black alone so that four plates never blur a letter. */
const isBlack = (rgb: number[], ink: string) => hex(rgb) === ink || rgb.every((channel) => channel <= 0.1)
const hex = (rgb: number[]) => `#${rgb.map((channel) => Math.round(channel * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase()

async function inksOf(rgb: number[], black: string, profile: string): Promise<string> {
  if (rgb.every((channel) => channel >= 0.999)) return '0 0 0 0'
  if (isBlack(rgb, black)) return '0 0 0 1'
  return (await printed(hex(rgb), profile)).cmyk.map((ink) => ink / 100).join(' ')
}

/** The flat colours of every drawing of the PDF, from the screen to the inks of the printer. */
async function toInks(source: Buffer, profile: string): Promise<Uint8Array> {
  const document = await PDFDocument.load(source)
  if (document.getPageCount() !== 1) throw new Refusal(`Le visuel fait ${document.getPageCount()} pages au lieu d’une.`)
  const black = readValues().values.flatMap((value) => (value.name === 'couleur-encre' && value.type === 'color' ? [value.hex] : []))[0] ?? ''
  const cmykSpace = PDFName.of('DeviceCMYK')
  const contents = document.getPage(0).node.Contents()
  const drawn = new Set<unknown>(contents instanceof PDFArray ? contents.asArray().map((ref) => document.context.lookup(ref)) : [contents])
  for (const [ref, object] of document.context.enumerateIndirectObjects()) {
    // Transparency is mixed in inks too: mixed in RGB, black alone would come back in four inks.
    const dict = object instanceof PDFRawStream ? object.dict : object instanceof PDFDict ? object : undefined
    const group = dict?.lookupMaybe(PDFName.of('Group'), PDFDict)
    if (group?.has(PDFName.of('CS'))) group.set(PDFName.of('CS'), cmykSpace)
    if (!(object instanceof PDFRawStream)) continue
    if (!drawn.has(object) && object.dict.get(PDFName.of('Subtype')) !== PDFName.of('Form')) continue
    const text = Buffer.from(decodePDFRawStream(object).decode()).toString('latin1')
    const COLOR = /(?<![\d.])([\d.]+) ([\d.]+) ([\d.]+) (rg|RG)\b/g
    const inks = new Map<string, string>()
    for (const [, r, g, b] of text.matchAll(COLOR)) if (!inks.has(`${r} ${g} ${b}`)) inks.set(`${r} ${g} ${b}`, await inksOf([Number(r), Number(g), Number(b)], black, profile))
    const next = text.replace(COLOR, (_, r, g, b, operator: string) => `${inks.get(`${r} ${g} ${b}`)} ${operator === 'rg' ? 'k' : 'K'}`)
    const stream = document.context.flateStream(Buffer.from(next, 'latin1'))
    for (const [key, value] of object.dict.entries()) if (!['Length', 'Filter', 'DecodeParms'].includes(key.decodeText())) stream.dict.set(key, value)
    document.context.assign(ref, stream)
  }
  return document.save()
}

async function ghostscript(args: string[], profile: string) {
  const { code, output } = await launch(['gs', '-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', `--permit-file-read=${profile}`, ...args], ROOT)
  if (code !== 0) throw new Refusal(`Ghostscript ne convertit pas le fichier. L’installer s’il manque : sudo apt install ghostscript\n${output}`)
}

/** The boxes, the printing condition and the crop marks. */
async function finish(pdf: Buffer, [width, height]: [number, number], printer: Printer, title: string): Promise<Uint8Array> {
  const document = await PDFDocument.load(pdf, { updateMetadata: false })
  const page = document.getPage(0)
  const bleed = printer.fondPerdu * POINTS
  const [w, h] = [width * POINTS, height * POINTS]
  if (printer.traitsDeCoupe) {
    const room = MARKS.room * POINTS
    page.setMediaBox(-room, -room, w + 2 * bleed + 2 * room, h + 2 * bleed + 2 * room)
    page.setCropBox(-room, -room, w + 2 * bleed + 2 * room, h + 2 * bleed + 2 * room)
    const length = MARKS.length * POINTS
    // They stop before the bleed, and print on the four plates.
    const line = (x1: number, y1: number, x2: number, y2: number) => page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: 0.25, color: cmyk(1, 1, 1, 1) })
    const gap = 1 * POINTS
    for (const x of [bleed, bleed + w]) {
      line(x, -gap, x, -gap - length)
      line(x, h + 2 * bleed + gap, x, h + 2 * bleed + gap + length)
    }
    for (const y of [bleed, bleed + h]) {
      line(-gap, y, -gap - length, y)
      line(w + 2 * bleed + gap, y, w + 2 * bleed + gap + length, y)
    }
  }
  page.setBleedBox(0, 0, w + 2 * bleed, h + 2 * bleed)
  page.setTrimBox(bleed, bleed, w, h)
  const { context } = document
  const profile = context.register(context.flateStream(readFileSync(join(ROOT, printer.profil)), { N: 4 }))
  const intent = context.obj({ Type: 'OutputIntent', S: 'GTS_PDFX', DestOutputProfile: profile })
  intent.set(PDFName.of('OutputConditionIdentifier'), PDFString.of(printer.condition))
  intent.set(PDFName.of('RegistryName'), PDFString.of('http://www.color.org'))
  document.catalog.set(PDFName.of('OutputIntents'), context.obj([intent]))
  document.setTitle(title)
  document.setCreator('Design system de Balade EcoLogique')
  // Readable by any printing tool, old ones included.
  return document.save({ useObjectStreams: false })
}

/** What the finished file holds, read again from the file itself. */
async function reread(pdf: Uint8Array, printer: Printer): Promise<Report> {
  const document = await PDFDocument.load(pdf)
  const errors: string[] = []
  const names: string[] = []
  const spaces = new Set<string>()
  const embedded = (descriptor: PDFDict | undefined) => ['FontFile', 'FontFile2', 'FontFile3'].some((key) => descriptor?.has(PDFName.of(key)))
  for (const [, object] of document.context.enumerateIndirectObjects()) {
    if (object instanceof PDFRawStream) {
      if (object.dict.get(PDFName.of('Subtype')) === PDFName.of('Image')) {
        const space = object.dict.lookup(PDFName.of('ColorSpace'))
        const base = space instanceof PDFArray ? space.lookup(0) : space
        const icc = space instanceof PDFArray && String(base) === '/ICCBased' ? space.lookup(1) : undefined
        spaces.add(icc instanceof PDFRawStream ? `ICC à ${icc.dict.lookup(PDFName.of('N'), PDFNumber).asNumber()} encres` : String(base ?? 'masque'))
      } else if (object.dict.get(PDFName.of('Subtype')) === PDFName.of('Form') || !object.dict.has(PDFName.of('Type'))) {
        if (!object.dict.has(PDFName.of('Length1')) && !object.dict.has(PDFName.of('N')) && object.dict.get(PDFName.of('Subtype')) === PDFName.of('Form')) {
          if (/[\d.] (rg|RG)\b/.test(Buffer.from(decodePDFRawStream(object).decode()).toString('latin1'))) errors.push('une couleur est restée en RVB')
        }
      }
    }
    if (object instanceof PDFDict && object.get(PDFName.of('Type')) === PDFName.of('FontDescriptor')) {
      const name = object.lookup(PDFName.of('FontName'), PDFName).decodeText()
      names.push(name.replace(/^[A-Z]{6}\+/, ''))
      if (!embedded(object)) errors.push(`police absente du fichier : ${name}`)
    }
  }
  for (const space of spaces) if (!['/DeviceCMYK', '/DeviceGray', 'ICC à 4 encres', 'ICC à 1 encres', 'masque', '/Indexed'].includes(space)) errors.push(`une image n’est pas en CMJN : ${space}`)
  if (printer.polices === 'traces' && names.length > 0) errors.push(`il reste des polices : ${names.join(', ')}`)
  return { errors, notes: [names.length === 0 ? 'polices : aucune, textes en tracés' : `polices dans le fichier : ${[...new Set(names)].sort().join(', ')}`] }
}

/**
 * How far the paper is from the page, in percent of grey: a shrunk page or a lost photo shows, dull inks do not. Paper has no deep black, and
 * versions of Ghostscript disagree on it: the tones of the paper are first brought to those of the page, by the straight line that fits best.
 */
async function distance(page: Buffer, paper: Buffer): Promise<number> {
  const grey = (image: Buffer) => sharp(image).flatten({ background: 'white' }).resize(200, 280, { fit: 'fill' }).greyscale().raw().toBuffer()
  const [a, b] = await Promise.all([grey(page), grey(paper)])
  const mean = (values: Buffer) => values.reduce((sum, value) => sum + value, 0) / values.length
  const [meanA, meanB] = [mean(a), mean(b)]
  let [shared, spread] = [0, 0]
  b.forEach((value, index) => {
    shared += (value - meanB) * ((a[index] ?? 0) - meanA)
    spread += (value - meanB) ** 2
  })
  const slope = spread === 0 ? 0 : shared / spread
  return (b.reduce((sum, value, index) => sum + Math.abs(meanA + slope * (value - meanB) - (a[index] ?? 0)), 0) * 100) / 255 / b.length
}

/** The mean of the four inks added up, in percent, inside the cut. */
function meanInk(pam: Buffer): number {
  const head = pam.indexOf('ENDHDR\n') + 'ENDHDR\n'.length
  let sum = 0
  for (let i = head; i < pam.length; i++) sum += pam[i] ?? 0
  return (sum * 100) / 255 / ((pam.length - head) / 4)
}

/** Beyond this, in percent, something moved: the same page is under 2. */
const ALIKE = 3
const INK_LIMIT = { usual: 'seuil-encre-affiche', rare: 'seuil-encre-affiche-rare' }

export interface Printed {
  pdf: Uint8Array
  /** The file as the paper will show it, for the eye: the greens are duller than on a screen. */
  proof: Buffer
  report: Report
}

export async function print(studio: Studio, visual: Visual, printer: Printer): Promise<Printed> {
  const [width, height] = visual.papier ?? [0, 0]
  if (!width || !height) throw new Refusal(`${visual.folder}/modele.json : pour un PDF, dire sa taille en mm, « papier ».`)
  const [w, h] = [width + 2 * printer.fondPerdu, height + 2 * printer.fondPerdu]
  const page = await open(studio, visual, { width: 990, height: Math.round((990 * height) / width) })
  const measured = await inspect(page, visual, printer.resolution)
  const seen = await page.locator('.bel-visuel').screenshot()
  await page.emulateMedia({ media: 'print' })
  await page.addStyleTag({
    content: `@page { size: ${w}mm ${h}mm; margin: 0 }
      /* Nothing may be wider than the paper: the browser would shrink the whole page to fit it. */
      html, body { margin: 0; padding: 0; width: ${w}mm; height: ${h}mm; overflow: hidden }
      body { position: relative; contain: paint }
      .bel-visuel { position: absolute !important; top: ${printer.fondPerdu}mm; left: ${printer.fondPerdu}mm; width: ${width}mm !important; height: ${height}mm; overflow: visible !important; print-color-adjust: exact }`,
  })
  const title = await page.title()
  const raw = await page.pdf({ width: `${w}mm`, height: `${h}mm`, printBackground: true, preferCSSPageSize: true })
  const folder = mkdtempSync(join(tmpdir(), 'bel-impression-'))
  try {
    const at = (name: string) => join(folder, name)
    const profile = join(ROOT, printer.profil)
    writeFileSync(at('encres.pdf'), await toInks(raw, printer.profil))
    await ghostscript(
      [
        '-sDEVICE=pdfwrite',
        '-dCompatibilityLevel=1.6',
        '-sColorConversionStrategy=CMYK',
        '-sProcessColorModel=DeviceCMYK',
        `-sOutputICCProfile=${profile}`,
        `-sDefaultCMYKProfile=${profile}`,
        // Relative colorimetric, as for the values.
        '-dRenderIntent=1',
        '-dBlackPtComp=0',
        '-dPreserveAnnots=false',
        '-dDownsampleColorImages=false',
        '-dDownsampleGrayImages=false',
        '-dDownsampleMonoImages=false',
        '-dAutoFilterColorImages=false',
        '-dColorImageFilter=/FlateEncode',
        '-dAutoFilterGrayImages=false',
        '-dGrayImageFilter=/FlateEncode',
        ...(printer.polices === 'traces' ? ['-dNoOutputFonts'] : ['-dEmbedAllFonts=true', '-dSubsetFonts=true']),
        `-sOutputFile=${at('cmjn.pdf')}`,
        at('encres.pdf'),
      ],
      profile,
    )
    const pdf = await finish(readFileSync(at('cmjn.pdf')), [width, height], printer, title)
    writeFileSync(at('fini.pdf'), pdf)
    // Everything below is read from the finished file, never from the page.
    const DPI = 100
    const common = [`-sDefaultCMYKProfile=${profile}`, '-dUseTrimBox']
    await Promise.all([
      ghostscript(['-sDEVICE=png16m', `-r${DPI}`, '-dTextAlphaBits=4', '-dGraphicsAlphaBits=4', ...common, `-sOutputFile=${at('epreuve.png')}`, at('fini.pdf')], profile),
      ghostscript(['-sDEVICE=pamcmyk32', '-r36', `-sOutputICCProfile=${profile}`, ...common, `-sOutputFile=${at('encres.pam')}`, at('fini.pdf')], profile),
    ])
    const proof = readFileSync(at('epreuve.png'))
    const code = await checkCode(page, proof, DPI / 25.4)
    const file = await reread(pdf, printer)
    const apart = await distance(seen, proof)
    const ink = Math.round(meanInk(readFileSync(at('encres.pam'))))
    const limit = readValues().values.find((value) => value.name === (visual.rare ? INK_LIMIT.rare : INK_LIMIT.usual))
    const most = limit?.type === 'number' ? limit.value : 150
    const size = `coupe ${width} × ${height} mm, fond perdu ${String(printer.fondPerdu).replace('.', ',')} mm${printer.traitsDeCoupe ? ', traits de coupe' : ''}, CMJN ${printer.condition}`
    return {
      pdf,
      proof,
      report: {
        errors: [...measured.errors, ...code.errors, ...file.errors, ...(apart > ALIKE ? ['le fichier ne ressemble pas à la page : regarder l’aperçu'] : [])],
        notes: [size, ...(file.notes ?? []), ...(code.notes ?? []), `encre moyenne : ${ink} %, seuil ${most} %${visual.rare ? ' (une affiche imprimée sur cinq au plus)' : ''}${ink > most ? ', dépassé' : ''}`, ...(measured.notes ?? [])],
      },
    }
  } finally {
    await page.close()
    rmSync(folder, { recursive: true, force: true })
  }
}

