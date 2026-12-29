// Builds the documentation site: what it serves as is (assets, elements, Modèles, downloads), then its pages, then its search.
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import type { Shown } from '../sorties/json.ts'
import { launch } from './launch.ts'
import { filesIn, read, Refusal, ROOT } from './repo.ts'

export const OUT = join(ROOT, 'site/out')
const PUBLIC = join(ROOT, 'site/public')

/** The colours in words, for someone who pastes them in Canva or gives them to a printer. */
function colorsAsText(): string {
  const { valeurs } = JSON.parse(read('sorties/valeurs.json')) as { valeurs: Shown[] }
  const lines = valeurs
    .filter((value) => value.hex)
    .map((value) => `${value.libelle}\n  Écran : ${value.hex}\n  Impression, calcul en FOGRA39 : C ${value.cmjn?.[0]}  M ${value.cmjn?.[1]}  J ${value.cmjn?.[2]}  N ${value.cmjn?.[3]}\n  Pour : ${value.usage}\n  Éviter : ${value.eviter}\n`)
  return `Les couleurs de Balade EcoLogique\n\n${lines.join('\n')}`
}

/** The same folders as in the repository, so that a relative link written in a file is right in both places. */
async function prepare() {
  rmSync(PUBLIC, { recursive: true, force: true })
  mkdirSync(join(PUBLIC, 'telecharger/personnages'), { recursive: true })
  for (const folder of ['assets', 'composants', 'modeles', 'sorties/css'])
    for (const file of filesIn(folder)) if (!file.endsWith('.json') && !file.endsWith('.icc')) cpSync(join(ROOT, file), join(PUBLIC, file))
  const elements = filesIn('composants').filter((path) => path !== 'composants/base.css')
  // In a layer: whatever its place in the page, the style sheet of the site has the last word.
  const all = ['sorties/css/valeurs.css', 'composants/base.css', ...elements].map(read).join('\n')
  writeFileSync(join(PUBLIC, 'composants/tout.css'), `@layer composants {\n${all}\n}\n`)
  writeFileSync(join(PUBLIC, 'telecharger/couleurs-balade-ecologique.txt'), colorsAsText())
  cpSync(join(ROOT, 'sorties/mailpoet/newsletter.json'), join(PUBLIC, 'telecharger/newsletter-mailpoet.json'))
  await Promise.all(
    filesIn('assets/personnages')
      .filter((path) => path.endsWith('.svg'))
      .map((path) =>
        sharp(readFileSync(join(ROOT, path)), { density: 300 })
          .resize({ height: 1600 })
          .png({ palette: true })
          .toFile(join(PUBLIC, 'telecharger/personnages', path.slice('assets/personnages/'.length).replace('.svg', '.png'))),
      ),
  )
}

const NEXT = join(ROOT, 'node_modules/next/dist/bin/next')
const environment = () => ({ ...process.env, BEL_ROOT: ROOT, NEXT_TELEMETRY_DISABLED: '1' })

export async function build(): Promise<void> {
  await prepare()
  const pages = await launch([process.execPath, NEXT, 'build', 'site'], ROOT, { ...environment(), NODE_ENV: 'production' })
  if (pages.code !== 0) throw new Refusal(`Le site ne se construit pas :\n${pages.output}`)
  const search = await launch([process.execPath, 'node_modules/pagefind/lib/runner/bin.cjs', '--site', 'site/out', '--output-subdir', 'recherche'], ROOT)
  if (search.code !== 0) throw new Refusal(`La recherche ne s’indexe pas :\n${search.output}`)
}

/** The site while it is being written, on http://localhost:4330. The search only exists once built. */
export async function develop(port: string): Promise<boolean> {
  await prepare()
  const child = spawn(process.execPath, [NEXT, 'dev', 'site', '--port', port], { cwd: ROOT, env: environment(), stdio: 'inherit' })
  return new Promise((resolve) => child.on('close', (code) => resolve(code === 0)))
}
