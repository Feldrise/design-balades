// A Support whose repository receives generated files: how it is recognised, whatever the name of its folder, and what
// happens there. One module a Support in `outils/supports/`.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { originOf, withoutOrigin, withOrigin } from './outputs.ts'
import { modulesOf, read, Refusal, ROOT, tryGit, typedPath } from './repo.ts'

export interface Copy {
  /** A generated file of this repository. */
  from: string
  /** Its place in the Support. */
  to: string
}

/** A test command of the Support, run from its root. */
export type Command = string[]

export interface Support {
  name: string
  label: string
  /** Tells this Support by what it contains, never by the name of its folder. */
  recognises(path: string): boolean
  copies: Copy[]
  /** Its code, which must take every colour from the copied file: a pattern a way of writing one by hand. */
  code: { files: RegExp; except?: RegExp; colors: RegExp[] }
  /** Its files that cannot read the copied one (e-mails, web page): a colour written there must be one of our values. */
  texts: RegExp
  tests: {
    all: Command[]
    /** The tests that these changed files touch. */
    touched(path: string, files: string[]): Command[]
    /** The tests named by the person: files of the app, packages of the API. */
    named(names: string[]): Command[]
    /** Why these commands would skip some of their tests on this machine, if so: a test tool says nothing of it. */
    skipped?(path: string, commands: Command[]): string | undefined
  }
  /** What to weigh, compared to a `seuil` of the values. Shown, never blocking. */
  weights?(path: string): { label: string; bytes: number; limit: string }[]
  /** Why something could not be weighed, if so. */
  unweighed?(path: string): string | undefined
}

export interface Checkout {
  support: Support
  path: string
}

export async function recognise(typed: string): Promise<Checkout> {
  const path = typedPath(typed)
  const supports = await modulesOf<Support>('supports', 'support')
  const support = supports.find((candidate) => candidate.recognises(path))
  if (!support) throw new Refusal(`${typed} n’est pas un Support connu : ${supports.map((known) => known.label).join(', ')}.`)
  return { support, path }
}

/** The commit that last changed a generated file, and whether it has changed since. */
function originHere(file: string) {
  const commit = tryGit(ROOT, 'log', '-1', '--format=%h', '--', file) || 'inconnu'
  const dirty = tryGit(ROOT, 'status', '--porcelain', '--', file) !== ''
  return dirty ? `${commit}, puis modifié sans commit` : commit
}

export function copyTo({ support, path }: Checkout): string[] {
  return support.copies.map((copy) => {
    const target = join(path, copy.to)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, withOrigin(read(copy.from), originHere(copy.from)))
    return copy.to
  })
}

export interface CopyState {
  file: string
  /** What is wrong, nothing when the copy is up to date. */
  problem?: string
  origin?: string
}

export function compareTo({ support, path }: Checkout): CopyState[] {
  return support.copies.map((copy) => {
    const target = join(path, copy.to)
    if (!existsSync(target)) return { file: copy.to, problem: 'absent' }
    const content = readFileSync(target, 'utf8')
    const origin = originOf(content)
    const state = { file: copy.to, origin }
    if (withoutOrigin(content) === withoutOrigin(read(copy.from)))
      return origin?.includes('sans commit') ? { ...state, problem: `copié depuis des valeurs pas encore commitées (${origin})` } : state
    const commit = origin?.match(/^[0-9a-f]{7,40}/)?.[0]
    const then = commit && tryGit(ROOT, 'show', `${commit}:${copy.from}`)
    if (then !== undefined && withoutOrigin(content).trimEnd() === withoutOrigin(then || '').trimEnd()) return { ...state, problem: `en retard, copié au commit ${commit}` }
    return { ...state, problem: 'différent du fichier généré : modifié à la main, ou copié depuis un commit inconnu ici' }
  })
}
