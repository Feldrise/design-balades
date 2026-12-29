import { join } from 'node:path'
import sharp from 'sharp'
import type { CommandLine } from '../bel.ts'
import { ROOT } from '../lib/repo.ts'
import { readValues } from '../lib/values.ts'

/** Drawn twice as large as it shows, for a sharp screen. */
const SHARP = 2

interface Scene {
  name: string
  width: number
  height: number
  pose: string
  poseHeight: number
  living: string
  livingHeight: number
}
const SCENES: Scene[] = [
  { name: 'chanterelle', width: 240, height: 130, pose: 'loupe', poseHeight: 80, living: 'chanterelle', livingHeight: 126 },
  { name: 'cerf', width: 240, height: 150, pose: 'dos', poseHeight: 80, living: 'cerf', livingHeight: 146 },
]

const file = (path: string) => join(ROOT, path)

export const command: CommandLine = {
  summary: 'refait les images des e-mails, le logo et les Scènes, dans assets/email',
  async run() {
    const colors = new Map(readValues().values.flatMap((value) => (value.type === 'color' ? [[value.key, value.hex]] : [])) as [string, string][])
    // On its own background, not transparent: a mailbox that darkens the e-mail leaves the image as it is.
    await sharp(file('assets/logo/logo.png')).resize({ height: 48 * SHARP }).flatten({ background: colors.get('fond') }).png({ palette: true, quality: 90 }).toFile(file('assets/email/logo.png'))
    for (const { name, width, height, pose, poseHeight, living, livingHeight } of SCENES) {
      const person = await sharp(file(`assets/personnages/${pose}.svg`), { density: 300 }).resize({ height: poseHeight * SHARP }).png().toBuffer()
      const animal = await sharp(file(`assets/photos/${living}.webp`)).resize({ height: livingHeight * SHARP }).png().toBuffer()
      const { width: animalWidth = 0 } = await sharp(animal).metadata()
      await sharp({ create: { width: width * SHARP, height: height * SHARP, channels: 3, background: colors.get('surface') ?? 'white' } })
        .composite([
          { input: person, left: 0, top: (height - poseHeight) * SHARP },
          { input: animal, left: width * SHARP - animalWidth, top: (height - livingHeight) * SHARP },
        ])
        .png({ palette: true, quality: 90 })
        .toFile(file(`assets/email/scene-${name}.png`))
      console.log(`écrit : assets/email/scene-${name}.png`)
    }
    return true
  },
}
