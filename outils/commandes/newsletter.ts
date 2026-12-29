import { statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp, { type Sharp } from 'sharp'
import type { CommandLine } from '../bel.ts'
import { imagesOf, NEWSLETTER, readContent } from '../lib/newsletter.ts'
import { ROOT } from '../lib/repo.ts'
import { picture, readVisual, withStudio } from '../lib/visuel.ts'

export const command: CommandLine = {
  summary: 'fait les images de la newsletter, d’après modeles/newsletter/contenu.json ; puis pnpm generer',
  async run() {
    const content = readContent()
    const files = imagesOf(content)
    const save = (name: string, image: Buffer) => {
      writeFileSync(join(ROOT, NEWSLETTER, name), image)
      console.log(`écrit : ${NEWSLETTER}/${name} (${Math.round(statSync(join(ROOT, NEWSLETTER, name)).size / 1000)} Ko)`)
    }
    // Outlook reads no WebP. Twice the size shown, for a sharp screen.
    const jpeg = (image: Sharp) => image.flatten({ background: 'white' }).jpeg({ quality: 78, mozjpeg: true }).toBuffer()
    const { png, report } = await withStudio((studio) => picture(studio, readVisual(content.enTete.modele)))
    for (const error of report.errors) console.log(`    ✖ ${error}`)
    save(files.header, await jpeg(sharp(png)))
    for (const [file, { photo, cadrage }] of [
      [files.next, content.prochaine],
      [files.watch, content.guetter],
    ] as const)
      save(file, await jpeg(sharp(join(ROOT, `assets/photos/${photo}.webp`)).resize(cadrage[0] * 2, cadrage[1] * 2, { fit: 'cover', position: 'attention' })))
    save(files.logo, await sharp(join(ROOT, 'assets/logo/logo.png')).resize({ width: 320 }).png({ palette: true }).toBuffer())
    return report.errors.length === 0
  },
}
