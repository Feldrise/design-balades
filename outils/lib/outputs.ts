// The generated files: each module of `outils/sorties/` turns the values (and, for the skill, the Fiches) into files of this
// repository. Every one says that it is generated, and from what.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { exists, filesIn, modulesOf, read, Refusal, ROOT } from './repo.ts'
import { readValues, type Value } from './values.ts'

export interface GeneratedFile {
  /** From the root of this repository. */
  path: string
  content: string
}

export interface Output {
  name: string
  files(values: Value[]): GeneratedFile[] | Promise<GeneratedFile[]>
}

const ORIGIN = 'Commit d’origine : '
const UNKNOWN = 'inscrit à la copie'
const ORIGIN_LINE = new RegExp(`${ORIGIN}.*`)

/** The mention at the head of a generated file, one sentence a line, to put in comments. */
export const MENTION = [
  'Généré par le design system de Balade EcoLogique : ne pas modifier à la main.',
  'Pour changer une valeur : valeurs/balade.tokens.json dans github.com/Feldrise/design-balades, puis « pnpm generer » et « pnpm copier ».',
  `${ORIGIN}${UNKNOWN}.`,
]

export const withOrigin = (content: string, origin: string) => content.replace(ORIGIN_LINE, `${ORIGIN}${origin}.`)
export const originOf = (content: string) => ORIGIN_LINE.exec(content)?.[0].slice(ORIGIN.length).replace(/\.$/, '')
/** A generated file without the commit it was copied from, the only line that may differ. */
export const withoutOrigin = (content: string) => withOrigin(content, UNKNOWN)

/** The folder that only holds generated files: one that nothing produces any more must go. */
const GENERATED_ONLY = 'sorties'

/** What the outputs should be, without writing anything. Refuses when the values have errors. */
export async function generated(): Promise<GeneratedFile[]> {
  const { values, errors } = readValues()
  if (errors.length > 0) throw new Refusal(`Rien n’est écrit, les valeurs ont des erreurs :\n${errors.map((error) => `  - ${error}`).join('\n')}`)
  const outputs = await modulesOf<Output>('sorties', 'output')
  return (await Promise.all(outputs.map((output) => output.files(values)))).flat()
}

export interface Drift {
  path: string
  reason: 'à régénérer' | 'à retirer'
}

export async function drifts(): Promise<Drift[]> {
  const files = await generated()
  const known = new Set(files.map((file) => file.path))
  return [
    ...files.filter((file) => !exists(file.path) || read(file.path) !== file.content).map((file): Drift => ({ path: file.path, reason: 'à régénérer' })),
    ...filesIn(GENERATED_ONLY)
      .filter((path) => !known.has(path))
      .map((path): Drift => ({ path, reason: 'à retirer' })),
  ]
}

/** Writes what has changed, and returns it. */
export async function write(): Promise<Drift[]> {
  const files = new Map((await generated()).map((file) => [file.path, file.content]))
  const changes = await drifts()
  for (const { path } of changes) {
    const content = files.get(path)
    if (content === undefined) rmSync(join(ROOT, path))
    else {
      mkdirSync(dirname(join(ROOT, path)), { recursive: true })
      writeFileSync(join(ROOT, path), content)
    }
  }
  return changes
}
