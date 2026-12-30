import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import sharp, { type Sharp } from 'sharp'
import type { CommandLine } from '../bel.ts'
import { imagesOf, NEWSLETTER, readContent } from '../lib/newsletter.ts'
import { NO_PHOTO, type Paysage, type PaysageColor, paysage, paysageFile, toPaysageColor } from '../lib/paysage.ts'
import { exists, Refusal, ROOT } from '../lib/repo.ts'
import { picture, readVisual, withStudio } from '../lib/visuel.ts'

const ONE = 'pnpm bel newsletter <photo> <couleur> <pose> [gauche]'

function save(path: string, image: Buffer) {
  mkdirSync(dirname(join(ROOT, path)), { recursive: true })
  writeFileSync(join(ROOT, path), image)
  console.log(`écrit : ${path} (${Math.round(statSync(join(ROOT, path)).size / 1000)} Ko)`)
}

async function saveRamble(folder: string, ramble: Paysage, color: PaysageColor) {
  const { jpeg, enlarged } = await paysage(ramble, color)
  save(`${folder}/${paysageFile(ramble, color)}`, jpeg)
  if (enlarged > 1.05) console.log(`    · photo petite, agrandie ${enlarged.toFixed(1).replace('.', ',')} fois`)
}

export const command: CommandLine = {
  summary: `fait les images de la newsletter, d’après modeles/newsletter/contenu.json, puis pnpm generer ; ou l’image d’une seule balade : ${ONE}`,
  async run(args) {
    if (args.length > 0) {
      const [photo = '', color = '', personnage = '', cote = 'droite'] = args
      if (!personnage || (cote !== 'gauche' && cote !== 'droite')) throw new Refusal(`Donner une photo (ou « ${NO_PHOTO} »), une couleur et une pose : ${ONE}`)
      const named = photo === NO_PHOTO ? undefined : exists(`assets/photos/${photo}.webp`) ? photo : resolve(process.env.INIT_CWD ?? process.cwd(), photo)
      await saveRamble('productions/newsletter', { photo: named, personnage, cote }, toPaysageColor(color))
      return true
    }
    const content = readContent()
    const files = imagesOf(content)
    const jpeg = (image: Sharp) => image.flatten({ background: 'white' }).jpeg({ quality: 78, mozjpeg: true }).toBuffer()
    const { png, report } = await withStudio((studio) => picture(studio, readVisual(content.enTete.modele)))
    for (const error of report.errors) console.log(`    ✖ ${error}`)
    save(`${NEWSLETTER}/${files.header}`, await jpeg(sharp(png)))
    for (const { ramble, color } of files.rambles) await saveRamble(NEWSLETTER, ramble, color)
    // Twice the size shown, for a sharp screen.
    for (const { photo, cadrage } of files.photos)
      save(`${NEWSLETTER}/${photo}.jpg`, await jpeg(sharp(join(ROOT, `assets/photos/${photo}.webp`)).resize(cadrage[0] * 2, cadrage[1] * 2, { fit: 'cover', position: 'attention' })))
    save(`${NEWSLETTER}/${files.logo}`, await sharp(join(ROOT, 'assets/logo/logo.png')).resize({ width: 320 }).png({ palette: true }).toBuffer())
    return report.errors.length === 0
  },
}
