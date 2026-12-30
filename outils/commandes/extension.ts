import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import type { CommandLine } from '../bel.ts'
import { filesIn, read, ROOT } from '../lib/repo.ts'
import { zip } from '../lib/zip.ts'

const NAME = 'balade-ecologique'
const SOURCE = `wordpress/${NAME}`
const BUILT = 'wordpress/construit'
const FOLDER = `${BUILT}/${NAME}`
/** The elements a page of the site can hold. */
const ELEMENTS = ['bouton', 'ticket', 'guide', 'colline']
/** The height of what is alive in a Scène, twice as large as it shows. */
const LIVING = 640
const SCENES = [
  { name: 'cerf', pose: 'dos', living: 'cerf' },
  { name: 'bergeronnette', pose: 'couche', living: 'bergeronnette' },
  { name: 'chanterelle', pose: 'loupe', living: 'chanterelle' },
]

const at = (path: string) => join(ROOT, path)

/** A Scène in one image: whoever writes a page cannot take it apart. */
async function scene(name: string, pose: string, living: string) {
  const person = await sharp(at(`assets/personnages/${pose}.svg`), { density: 300 }).resize({ height: Math.round(LIVING * 0.42) }).png().toBuffer({ resolveWithObject: true })
  const animal = await sharp(at(`assets/photos/${living}.webp`)).resize({ height: LIVING }).png().toBuffer({ resolveWithObject: true })
  const gap = 32
  await sharp({ create: { width: person.info.width + gap + animal.info.width, height: LIVING, channels: 4, background: 'transparent' } })
    .composite([
      { input: person.data, left: 0, top: LIVING - person.info.height },
      { input: animal.data, left: person.info.width + gap, top: 0 },
    ])
    .webp({ quality: 82 })
    .toFile(at(`${FOLDER}/images/scene-${name}.webp`))
}

export const command: CommandLine = {
  summary: 'construit l’extension WordPress de la vitrine et son archive, dans wordpress/construit',
  async run() {
    // Emptied, not removed: the trial WordPress keeps this very folder open.
    mkdirSync(at(FOLDER), { recursive: true })
    for (const name of readdirSync(at(FOLDER))) rmSync(at(`${FOLDER}/${name}`), { recursive: true })
    for (const file of filesIn(SOURCE)) {
      const target = at(`${FOLDER}${file.slice(SOURCE.length)}`)
      mkdirSync(dirname(target), { recursive: true })
      cpSync(at(file), target)
    }
    for (const folder of ['images', 'polices']) mkdirSync(at(`${FOLDER}/${folder}`), { recursive: true })
    cpSync(at('sorties/wordpress/reglages.json'), at(`${FOLDER}/reglages.json`))
    for (const file of filesIn('assets/polices').filter((path) => /\.woff2$|OFL/.test(path))) cpSync(at(file), at(`${FOLDER}/polices/${file.split('/').pop()}`))
    const elements = ['sorties/css/valeurs.css', 'composants/base.css', ...ELEMENTS.map((name) => `composants/${name}.css`)]
    writeFileSync(at(`${FOLDER}/elements.css`), elements.map(read).join('\n').replaceAll('../assets/polices/', 'polices/'))
    await Promise.all(SCENES.map(({ name, pose, living }) => scene(name, pose, living)))
    for (const photo of ['cynorrhodons', 'guide-vera', 'cerf-lisiere'])
      await sharp(at(`assets/photos/${photo}.webp`)).resize(720, 540, { fit: 'cover', position: photo === 'guide-vera' ? 'north' : 'centre' }).webp({ quality: 78 }).toFile(at(`${FOLDER}/images/${photo}.webp`))
    const files = filesIn(FOLDER).map((path) => ({ name: path.slice(BUILT.length + 1), content: readFileSync(at(path)) }))
    writeFileSync(at(`${BUILT}/${NAME}.zip`), zip(files))
    console.log(`écrit : ${BUILT}/${NAME}.zip, ${files.length} fichiers`)
    return true
  },
}
