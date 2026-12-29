// This repository on disk: its root, its files, its git, and the folders whose modules are found by reading them, so that
// adding an output, a Support, a check or a command never means editing a list.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/** The site is bundled away from here when it is built: it is told where the repository is. */
export const ROOT = process.env.BEL_ROOT ?? join(import.meta.dirname, '../..')

export const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
export const exists = (path: string) => existsSync(join(ROOT, path))

/** The error of someone who can fix it: its message is shown without a stack. */
export class Refusal extends Error {}

/** Every file under a folder, relative to `root`, sorted; nothing when the folder does not exist. */
export function filesIn(folder: string, root = ROOT): string[] {
  const start = join(root, folder)
  if (!existsSync(start)) return []
  return readdirSync(start, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)))
    .sort()
}

/** The `name` export of every module of a folder of `outils/`, in the order of the file names. */
export async function modulesOf<T>(folder: string, name: string): Promise<T[]> {
  const files = filesIn(`outils/${folder}`).filter((file) => file.endsWith('.ts'))
  return Promise.all(
    files.map(async (file) => {
      const module = (await import(pathToFileURL(join(ROOT, file)).href)) as Record<string, T>
      const value = module[name]
      if (value === undefined) throw new Refusal(`${file} n’exporte pas « ${name} ».`)
      return value
    }),
  )
}

export function git(folder: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).trimEnd()
}

export function tryGit(folder: string, ...args: string[]): string | undefined {
  try {
    return git(folder, ...args)
  } catch {
    return undefined
  }
}

/** A path as typed: relative to where the person ran pnpm, which itself moves to the root. */
export function typedPath(path: string): string {
  const candidates = [process.env.INIT_CWD, process.cwd()].filter((from) => from !== undefined).map((from) => resolve(from, path))
  const found = candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isDirectory())
  if (!found) throw new Refusal(`Dossier introuvable : ${path}`)
  return found
}

/** The files changed since `base` in a repository, committed or not. Without `base`, since its default branch. */
export function changedFiles(folder: string, base?: string): string[] {
  const reference = base ?? ['origin/HEAD', 'origin/main', 'origin/master'].find((ref) => tryGit(folder, 'rev-parse', '--verify', '-q', ref))
  const since = reference ? tryGit(folder, 'merge-base', 'HEAD', reference) : 'HEAD'
  if (!since) throw new Refusal(`« ${reference} » n’a pas de commit commun avec ${folder}.`)
  const lists = [tryGit(folder, 'diff', '--name-only', '--relative', '-z', since), tryGit(folder, 'ls-files', '-o', '--exclude-standard', '-z')]
  return [...new Set(lists.flatMap((list) => (list ?? '').split('\0')))].filter(Boolean).sort()
}
