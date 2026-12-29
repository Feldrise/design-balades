// What the site shows, read from the repository at build time. The site holds no text of a Fiche and no value.
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { filesIn, read, ROOT } from '../../outils/lib/repo.ts'
import { type Entry, PARTS, readComing, readInventory, readModels, readSheets, type Sheet } from '../../outils/lib/sheets.ts'
import type { Shown } from '../../outils/sorties/json.ts'

export const { sheets: SHEETS } = readSheets()
export const { models: MODELS } = readModels()
export const INVENTORY = readInventory()
export const VALUES = (JSON.parse(read('sorties/valeurs.json')) as { valeurs: Shown[] }).valeurs

export const valueNamed = (name: string) => VALUES.find((value) => value.nom === name)
export const sheetNamed = (id: string) => SHEETS.find((sheet) => sheet.id === id)
export const sheetsOf = (part: string) => SHEETS.filter((sheet) => sheet.part === part)
export const addressOf = (sheet: Sheet) => `/${sheet.id}/`

const COMING = new Set(readComing().flatMap((mark) => mark.fiches))
export const comingIn = (part: string): Entry[] => INVENTORY.entrees.filter((entry) => COMING.has(entry.fiche) && entry.fiche.startsWith(`${part}/`))

export interface Section {
  slug: string
  title: string
  summary: string
  /** The folders of Fiches it gathers, with the title of each group when there are several. */
  groups: { part: string; title?: string }[]
}

export const SECTIONS: Section[] = [
  {
    slug: 'identite',
    title: 'L’identité',
    summary: 'Qui nous sommes, à quoi on nous reconnaît, et les éléments communs à tous nos Supports.',
    groups: [
      { part: 'identite', title: 'Qui nous sommes' },
      { part: 'commun', title: 'Les règles et les éléments communs' },
    ],
  },
  { slug: 'montrer', title: 'Montrer', summary: 'Affiches, publications, stories : arrêter le regard.', groups: [{ part: 'montrer' }] },
  { slug: 'se-reperer', title: 'Se repérer', summary: 'App, e-mails, bon cadeau, vitrine : trouver une balade et la réserver.', groups: [{ part: 'se-reperer' }] },
  { slug: 'ecrire', title: 'Écrire', summary: 'Comment on parle aux gens, et les mots qu’on évite.', groups: [{ part: 'ecrire' }] },
]

export const sectionOf = (part: string) => SECTIONS.find((section) => section.groups.some((group) => group.part === part))
if (PARTS.some((part) => !sectionOf(part))) throw new Error('Une partie des Fiches n’est dans aucune section du site.')

export const PAGES = [
  ...SECTIONS.map(({ slug, title }) => ({ address: `/${slug}/`, title, parts: sectionParts(slug) })),
  { address: '/telecharger/', title: 'Télécharger', parts: [] },
  { address: '/agents/', title: 'Pour les agents', parts: [] },
]

function sectionParts(slug: string) {
  return SECTIONS.find((section) => section.slug === slug)?.groups.map((group) => group.part) ?? []
}

export const sizeOf = (path: string) => {
  const bytes = statSync(join(ROOT, path)).size
  return bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} Ko` : `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} Mo`
}

export interface Pose {
  slug: string
  nom: string
  alt: string
  etat: 'croquis' | 'dessin'
}
export const POSES: Pose[] = filesIn('assets/personnages')
  .filter((path) => path.endsWith('.json'))
  .map((path) => ({ slug: path.slice('assets/personnages/'.length, -'.json'.length), ...(JSON.parse(read(path)) as Omit<Pose, 'slug'>) }))

export const ICONS = filesIn('assets/icones').map((path) => path.slice('assets/icones/'.length, -'.svg'.length))
