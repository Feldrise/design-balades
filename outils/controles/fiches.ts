import { dirname, join, normalize } from 'node:path'
import { colorsWritten } from '../lib/colors.ts'
import type { Control } from '../lib/controls.ts'
import { exists } from '../lib/repo.ts'
import { directives, DRAWN, EXAMPLES, readComing, readInventory, readSheets, SECTIONS, type Sheet } from '../lib/sheets.ts'
import { readValues } from '../lib/values.ts'

const plain = (text: string) => text.replaceAll('’', "'").trim()

/** What a Fiche must say and show, by itself. */
function faults(sheet: Sheet): string[] {
  const found: string[] = []
  const shown = directives(sheet)
  const count = (name: string) => shown.filter((directive) => directive.name === name).length
  if (sheet.kind !== 'texte') {
    const titles = [...sheet.body.matchAll(/^## (.+)$/gm)].map((match) => plain(match[1] ?? ''))
    for (const section of SECTIONS) if (!titles.includes(plain(section))) found.push(`il manque la rubrique « ${section} »`)
    if (count('a-faire') === 0 || count('a-eviter') === 0) found.push('il manque un exemple « a-faire » et un « a-eviter »')
  }
  if (sheet.kind === 'modele' && count('modele') === 0) found.push('il manque son Modèle visuel, <!-- modele: … -->')
  for (const { name } of shown) if (![...EXAMPLES, ...DRAWN].includes(name)) found.push(`le site ne sait pas montrer « ${name} »`)
  const families = new Set(readValues().values.map((value) => value.family))
  for (const { name, value } of shown) if (name === 'valeurs' && !families.has(value)) found.push(`famille de valeurs inconnue, « ${value} »`)
  for (const [, target = ''] of sheet.body.matchAll(/\]\(([^)#\s]+)[^)]*\)/g))
    if (!/^(https?:|mailto:)/.test(target) && !exists(normalize(join(dirname(sheet.path), target)))) found.push(`lien vers un fichier absent, ${target}`)
  for (const color of sheet.body.split('\n').flatMap((line) => colorsWritten(line))) found.push(`valeur recopiée, ${color} : nommer la couleur, ou la montrer avec <!-- valeurs: couleur -->`)
  return found.map((fault) => `${sheet.path} : ${fault}`)
}

export const control: Control = {
  name: 'fiches',
  summary: 'les Fiches sont complètes, et chaque entrée P1 de l’inventaire a la sienne',
  of: 'dépôt',
  run({ full }) {
    const { sheets, errors } = readSheets()
    const { entrees, supports } = readInventory()
    const written = new Set(sheets.map((sheet) => sheet.id))
    const coming = readComing()
    const marked = new Set(coming.flatMap((mark) => mark.fiches))
    const notes: string[] = []

    for (const entry of entrees) {
      if (entry.priorite === 'P1' && !written.has(entry.fiche) && !marked.has(entry.fiche))
        errors.push(`« ${entry.nom} » est P1 et n’a pas de Fiche : écrire fiches/${entry.fiche}.md`)
      if (entry.type === 'element' && entry.supports.length < 2 && !entry.raison)
        errors.push(`« ${entry.nom} » ne sert qu’à un Support : il reste chez lui, ou dit sa « raison »`)
      for (const support of entry.supports) if (!supports[support]) errors.push(`« ${entry.nom} » : Support inconnu, ${support}`)
    }
    const known = new Map(entrees.map((entry) => [entry.fiche, entry]))
    for (const sheet of sheets) {
      const entry = known.get(sheet.id)
      if (sheet.kind !== 'texte' && !entry) errors.push(`${sheet.path} n’est pas dans l’inventaire, fiches/inventaire.json`)
      if (entry && sheet.kind !== entry.type) errors.push(`${sheet.path} : son type est « ${entry.type} » dans l’inventaire`)
      errors.push(...faults(sheet))
    }
    for (const { path, ticket, fiches } of coming)
      for (const id of fiches) {
        if (!known.has(id)) errors.push(`${path} : ${id} n’est pas dans l’inventaire`)
        else if (written.has(id)) errors.push(`${path} : fiches/${id}.md existe, retirer sa marque`)
        else if (full) errors.push(`fiches/${id}.md est encore à venir (${ticket})`)
      }
    if (!full) for (const { ticket, fiches } of coming) if (fiches.length > 0) notes.push(`à venir, ${ticket} : ${fiches.join(', ')}`)
    return { errors, notes }
  },
}
