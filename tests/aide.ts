// What the tests share: a throwaway copy of this repository, throwaway Supports, and the commands run on them.
// The only seam is the command line (spec, « Testing Decisions »): a test changes a file, runs a command, reads what comes out.
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after } from 'node:test'

const ROOT = join(import.meta.dirname, '..')

/** Tests run inside a real repository: none of its git settings may leak into the throwaway ones. */
const env = () => ({ ...process.env, GIT_DIR: undefined, GIT_WORK_TREE: undefined, INIT_CWD: undefined, NODE_TEST_CONTEXT: undefined })

export class Folder {
  readonly path: string
  constructor(name: string) {
    this.path = mkdtempSync(join(tmpdir(), `bel-${name}-`))
    after(() => rmSync(this.path, { recursive: true, force: true }))
  }
  read(file: string) {
    return readFileSync(join(this.path, file), 'utf8')
  }
  write(file: string, content: string) {
    mkdirSync(dirname(join(this.path, file)), { recursive: true })
    writeFileSync(join(this.path, file), content)
  }
  /** Replaces a text that must be there: a test never passes because its change did nothing. */
  replace(file: string, before: string, next: string) {
    const content = this.read(file)
    if (!content.includes(before)) throw new Error(`« ${before} » absent de ${file}`)
    this.write(file, content.replace(before, next))
  }
  remove(file: string) {
    rmSync(join(this.path, file), { recursive: true })
  }
  git(...args: string[]) {
    return execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], {
      cwd: this.path,
      env: env(),
      encoding: 'utf8',
    }).trim()
  }
  commit(message = 'Essai') {
    this.git('add', '-A')
    this.git('commit', '-qm', message)
    return this.git('rev-parse', '--short', 'HEAD')
  }
}

export class Repository extends Folder {
  constructor() {
    super('design')
    const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' })
    for (const file of files.split('\0').filter(Boolean)) {
      try {
        cpSync(join(ROOT, file), join(this.path, file), { verbatimSymlinks: true })
      } catch (error) {
        // A file deleted but not committed yet
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }
    }
    symlinkSync(join(ROOT, 'node_modules'), join(this.path, 'node_modules'))
    this.git('init', '-q', '-b', 'master')
    this.commit('Départ')
  }
  /** `pnpm <command>`, in this copy. */
  run(...args: string[]) {
    const { status, stdout, stderr } = spawnSync(process.execPath, ['outils/bel.ts', ...args], {
      cwd: this.path,
      env: env(),
      encoding: 'utf8',
    })
    return { code: status, output: stdout + stderr }
  }
}

/** A Support in a folder whose name says nothing, as a worktree has. */
export function app() {
  const folder = new Folder('t3-1234')
  folder.write('pubspec.yaml', 'name: balade\n')
  folder.write('lib/main.dart', "import 'themes/valeurs.dart';\n\nfinal vert = Valeurs.couleurVert;\n")
  folder.git('init', '-q', '-b', 'master')
  return folder
}

export function api() {
  const folder = new Folder('t3-5678')
  folder.write('go.mod', 'module feldrise.com/balade\n\ngo 1.23.0\n')
  folder.write('main.go', 'package main\n\nfunc main() {}\n')
  folder.git('init', '-q', '-b', 'master')
  return folder
}
