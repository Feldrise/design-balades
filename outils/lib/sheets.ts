// The only reader of the Fiches, of the inventory and of what the Fiches show: examples and Modèles. The verification, the
// skill and the site all go through it.
import { exists, filesIn, read } from './repo.ts'

export type Kind = 'texte' | 'element' | 'modele'

export interface Sheet {
  /** `commun/bouton`: its place under `fiches/`. */
  id: string
  part: string
  slug: string
  path: string
  title: string
  summary: string
  kind: Kind
  order: number
  body: string
}

export interface Entry {
  nom: string
  fiche: string
  priorite: 'P1' | 'P2'
  type: 'element' | 'modele'
  supports: string[]
  /** Why it is here although a single Support uses it. */
  raison?: string
}

export interface Inventory {
  supports: Record<string, string>
  entrees: Entry[]
}

/** The marks of a ticket still to come. */
export interface Coming {
  path: string
  ticket: string
  fiches: string[]
}

/** What an element or a Modèle always says, in this order. */
export const SECTIONS = ['À quoi ça sert', 'De quoi c’est fait', 'Variantes et états', 'Accessibilité', 'Règles', 'À faire et à éviter']

/** The folders of `fiches/`, in the order of a reader who discovers us. */
export const PARTS = ['identite', 'commun', 'montrer', 'se-reperer', 'ecrire']

function parse(path: string): { sheet?: Sheet; error?: string } {
  const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(path)) ?? []
  if (head === undefined || body === undefined) return { error: `${path} : il manque l’en-tête entre deux lignes « --- ».` }
  const fields = Object.fromEntries(head.split('\n').map((line) => [line.slice(0, line.indexOf(':')).trim(), line.slice(line.indexOf(':') + 1).trim()]))
  const missing = ['titre', 'resume', 'type', 'ordre'].filter((name) => !fields[name])
  if (missing.length > 0) return { error: `${path} : il manque « ${missing.join(' », « ')} » dans l’en-tête.` }
  if (!['texte', 'element', 'modele'].includes(fields.type ?? '')) return { error: `${path} : le type est « texte », « element » ou « modele ».` }
  const id = path.slice('fiches/'.length, -'.md'.length)
  const [part = '', slug = ''] = id.split('/')
  if (!PARTS.includes(part) || !slug) return { error: `${path} : une Fiche va dans fiches/${PARTS.join('/, fiches/')}/.` }
  return {
    sheet: { id, part, slug, path, title: fields.titre ?? '', summary: fields.resume ?? '', kind: fields.type as Kind, order: Number(fields.ordre), body },
  }
}

export function readSheets(): { sheets: Sheet[]; errors: string[] } {
  const parsed = filesIn('fiches')
    .filter((path) => path.endsWith('.md'))
    .map(parse)
  return {
    sheets: parsed
      .flatMap(({ sheet }) => sheet ?? [])
      .sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part) || a.order - b.order || a.title.localeCompare(b.title, 'fr')),
    errors: parsed.flatMap(({ error }) => error ?? []),
  }
}

export const readInventory = () => JSON.parse(read('fiches/inventaire.json')) as Inventory

export const readComing = (): Coming[] =>
  filesIn('fiches/a-venir')
    .filter((path) => path.endsWith('.json'))
    .map((path) => ({ path, ...(JSON.parse(read(path)) as Omit<Coming, 'path'>) }))

/** A Fiche asks for what is not text with a comment alone on its line: `<!-- exemple: principal -->`, `<!-- icones -->`. */
export interface Directive {
  name: string
  value: string
}
const DIRECTIVE = /^<!-- ([a-z-]+)(?:: ([a-z0-9-]+))? -->$/

export type Block = { text: string } | Directive

/** The body of a Fiche cut at its directives. */
export function blocks(body: string): Block[] {
  const result: Block[] = []
  let text: string[] = []
  const flush = () => {
    if (text.join('').trim()) result.push({ text: text.join('\n') })
    text = []
  }
  for (const line of body.split('\n')) {
    const [match, name = '', value = ''] = DIRECTIVE.exec(line.trim()) ?? []
    if (!match) text.push(line)
    else {
      flush()
      result.push({ name, value })
    }
  }
  flush()
  return result
}

export const isDirective = (block: Block): block is Directive => 'name' in block
export const directives = (sheet: Sheet) => blocks(sheet.body).filter(isDirective)

/** The directives that show an example of the Fiche. */
export const EXAMPLES = ['exemple', 'a-faire', 'a-eviter']
/** The others the site knows how to draw. */
export const DRAWN = ['modele', 'valeurs', 'contrastes', 'poses', 'icones', 'inventaire']

export const examplePath = (sheet: Sheet, name: string) => `exemples/${sheet.id}/${name}.html`

export interface Model {
  slug: string
  /** The page to show: `modeles/<slug>/index.html`. */
  path: string
  titre: string
  resume: string
  support: string
  /** The window it is drawn in, in CSS pixels. */
  largeur: number
  hauteur: number
  /** The height of a second window, 390 px wide, for a page also read on a phone. */
  telephone?: number
  /** What `pnpm bel exporter` makes of it: its cut size in mm, or its picture in pixels. */
  papier?: [number, number]
  pixels?: [number, number]
}

export function readModels(): { models: Model[]; errors: string[] } {
  const models: Model[] = []
  const errors: string[] = []
  const slugs = new Set(filesIn('modeles').map((path) => path.split('/')[1] ?? ''))
  for (const slug of slugs) {
    const [card, path] = [`modeles/${slug}/modele.json`, `modeles/${slug}/index.html`]
    if (!exists(card) || !exists(path)) {
      errors.push(`modeles/${slug} : un Modèle a une page index.html et une fiche modele.json.`)
      continue
    }
    const fields = JSON.parse(read(card)) as Omit<Model, 'slug' | 'path'>
    const missing = (['titre', 'resume', 'support', 'largeur', 'hauteur'] as const).filter((name) => !fields[name])
    if (missing.length > 0) errors.push(`${card} : il manque « ${missing.join(' », « ')} ».`)
    models.push({ slug, path, ...fields })
  }
  return { models, errors }
}

export interface Rule {
  level: 'Bloquant' | 'Conseil'
  family: string
  /** « Contraste. », what stands in bold. */
  name: string
  /** The whole line, name included. */
  text: string
}

/** The rules, from their only reference: `fiches/commun/regles.md`. */
export function rulesIn(text: string): Rule[] {
  const rules: Rule[] = []
  let level = ''
  let family = ''
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) [level, family] = [line.slice(3), '']
    else if (line.startsWith('### ')) family = line.slice(4)
    else if ((level === 'Bloquant' || level === 'Conseil') && family && line.startsWith('- **'))
      rules.push({ level, family, name: /\*\*(.+?)\*\*/.exec(line)?.[1] ?? '', text: line.slice(2) })
  }
  return rules
}
export const RULES = 'fiches/commun/regles.md'
