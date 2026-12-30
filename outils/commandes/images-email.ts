import { statSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import type { CommandLine } from '../bel.ts'
import { hill } from '../lib/colline.ts'
import { ROOT } from '../lib/repo.ts'
import { readValues } from '../lib/values.ts'

/** Drawn twice as large as it shows, for a sharp screen. */
const SHARP = 2

/** The top of an e-mail, as wide as it is. */
const [WIDTH, HEIGHT] = [600, 210]
const RELIEF = 52

interface Top {
  name: string
  pose: string
  poseHeight: number
  living: string
  livingHeight: number
}
const TOPS: Top[] = [
  { name: 'chanterelle', pose: 'loupe', poseHeight: 100, living: 'chanterelle', livingHeight: 150 },
  { name: 'cerf', pose: 'dos', poseHeight: 92, living: 'cerf', livingHeight: 186 },
]

const file = (path: string) => join(ROOT, path)

export const command: CommandLine = {
  summary: 'refait les images des e-mails, dans assets/email, et celles que l’API pose dans le PDF du bon, dans assets/bon-cadeau',
  async run() {
    const colors = new Map(readValues().values.flatMap((value) => (value.type === 'color' ? [[value.key, value.hex]] : [])) as [string, string][])
    // On its own background, not transparent: a mailbox that darkens the e-mail leaves the image as it is.
    await sharp(file('assets/logo/logo.png')).resize({ height: 48 * SHARP }).flatten({ background: colors.get('fond') }).png({ palette: true, quality: 90 }).toFile(file('assets/email/logo.png'))
    const hills = [
      { curve: 'montante', color: 'vanille', top: HEIGHT - 84, relief: 60 },
      { curve: 'page', color: 'surface', top: HEIGHT - RELIEF, relief: RELIEF },
    ] as const
    const [far, near] = hills.map(({ curve, color, top, relief }) =>
      Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SHARP}" height="${HEIGHT * SHARP}"><path d="${hill(curve, { top: top * SHARP, width: WIDTH * SHARP, relief: relief * SHARP, bottom: HEIGHT * SHARP })}" fill="${colors.get(color)}"/></svg>`),
    )
    for (const { name, pose, poseHeight, living, livingHeight } of TOPS) {
      const person = await sharp(file(`assets/personnages/${pose}.svg`), { density: 300 }).resize({ height: poseHeight * SHARP }).png().toBuffer({ resolveWithObject: true })
      const animal = await sharp(file(`assets/photos/${living}.webp`)).resize({ height: livingHeight * SHARP }).png().toBuffer({ resolveWithObject: true })
      const right = WIDTH * SHARP - animal.info.width - 28 * SHARP
      await sharp({ create: { width: WIDTH * SHARP, height: HEIGHT * SHARP, channels: 3, background: colors.get('menthe') ?? 'white' } })
        .composite([
          { input: far, left: 0, top: 0 },
          { input: animal.data, left: right, top: (HEIGHT - 14 - livingHeight) * SHARP },
          { input: near, left: 0, top: 0 },
          { input: person.data, left: right - person.info.width - 24 * SHARP, top: (HEIGHT - 12 - poseHeight) * SHARP },
        ])
        .png({ palette: true, quality: 90 })
        .toFile(file(`assets/email/haut-${name}.png`))
      console.log(`écrit : assets/email/haut-${name}.png (${Math.round(statSync(file(`assets/email/haut-${name}.png`)).size / 1000)} Ko)`)
    }
    // The PDF of the bon draws its hills itself; these two stand on them, so their background stays transparent, in full colours: its library loses the soft edges of a palette.
    for (const [name, image] of [
      ['cerf', sharp(file('assets/photos/cerf.webp')).flop().resize({ height: 480 })],
      ['personnage', sharp(file('assets/personnages/dos.svg'), { density: 300 }).resize({ height: 252 })],
    ] as const) {
      const { size } = await image.png({ compressionLevel: 9 }).toFile(file(`assets/bon-cadeau/${name}.png`))
      console.log(`écrit : assets/bon-cadeau/${name}.png (${Math.round(size / 1000)} Ko)`)
    }
    return true
  },
}
