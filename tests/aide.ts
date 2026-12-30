// What the tests share: a throwaway copy of this repository, throwaway Supports, and the commands run on them.
// The only seam is the command line (spec, « Testing Decisions »): a test changes a file, runs a command, reads what comes out.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after } from 'node:test'

const ROOT = join(import.meta.dirname, '..')

/** Tests run inside a real repository: none of its git settings may leak into the throwaway ones. */
const env = () => ({ ...process.env, GIT_DIR: undefined, GIT_WORK_TREE: undefined, INIT_CWD: undefined, NODE_TEST_CONTEXT: undefined })

export class Folder {
  readonly path: string
  /** Removed after the test that made it, or at the very end when several tests start from it. */
  constructor(name: string, { shared = false, inside = tmpdir() } = {}) {
    mkdirSync(inside, { recursive: true })
    this.path = mkdtempSync(join(inside, `bel-${name}-`))
    const remove = () => rmSync(this.path, { recursive: true, force: true })
    if (shared) process.once('exit', remove)
    else after(remove)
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

/** This repository as it stands, committed once a test file: each test then starts from its own copy, made in an instant. */
let model: Folder | undefined

function modelRepository(): Folder {
  if (model) return model
  model = new Folder('modele', { shared: true })
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' })
  // A file deleted but not committed yet is still listed.
  const present = files.split('\0').filter((file) => file && existsSync(join(ROOT, file)))
  execFileSync('tar', ['-cf', join(model.path, 'copie.tar'), '--null', '-T', '-'], { cwd: ROOT, input: present.join('\0') })
  execFileSync('tar', ['-xf', 'copie.tar'], { cwd: model.path })
  rmSync(join(model.path, 'copie.tar'))
  symlinkSync(join(ROOT, 'node_modules'), join(model.path, 'node_modules'))
  model.git('init', '-q', '-b', 'master')
  model.commit('Départ')
  return model
}

export class Repository extends Folder {
  /** `forSite`: under this repository, as the site only reads packages that are under its root. */
  constructor({ forSite = false } = {}) {
    super('design', forSite ? { inside: join(ROOT, '.essais') } : {})
    execFileSync('cp', ['-a', `${modelRepository().path}/.`, this.path])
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

/** A colour as the source writes it, for the tests whose subject is not that colour. */
export const valueOf = (design: Repository, color: string) => (JSON.parse(design.read('valeurs/balade.tokens.json')) as { couleur: Record<string, { $value: string }> }).couleur[color]?.$value ?? `couleur ${color} absente`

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

export const SHEET = `---
titre: Flyer A5
resume: Une balade, une image, une date.
type: modele
ordre: 2
---

## À quoi ça sert

Arrêter un passant.

<!-- modele: essai -->

## De quoi c'est fait

Un titre.

## Variantes et états

Une seule.

## Accessibilité

Du texte.

## Règles

Une image.

## À faire et à éviter

<!-- a-faire: bon -->
Bien.

<!-- a-eviter: mauvais -->
Pas bien.
`

/** A mark of its own: the tests do not depend on what the tickets still have to write. */
export const MARK = 'fiches/a-venir/essai.json'
export const markAsComing = (design: Repository, ...fiches: string[]) => design.write(MARK, JSON.stringify({ ticket: 'https://example.com/issues/1', fiches }))

/** A Fiche, its examples and its Modèle, all in new files. */
export function addPoster(design: Repository) {
  design.write('fiches/montrer/flyer.md', SHEET)
  design.write('exemples/montrer/flyer/bon.html', '<p class="bel-titre">Bien</p>\n')
  design.write('exemples/montrer/flyer/mauvais.html', '<p>Pas bien</p>\n')
  design.write('modeles/essai/modele.json', '{ "titre": "Une affiche", "resume": "Pour l’essai.", "support": "affiche", "largeur": 297, "hauteur": 420 }\n')
  design.write(
    'modeles/essai/index.html',
    '<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<title>Une affiche</title>\n<link rel="stylesheet" href="../../sorties/css/valeurs.css">\n</head>\n<body class="bel"><h1>Les oiseaux</h1><img src="../../assets/personnages/dos.svg" alt=""></body>\n</html>\n',
  )
}
