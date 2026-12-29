import type { Control } from '../lib/controls.ts'
import { faultsOf } from '../lib/pages.ts'
import { filesIn, read } from '../lib/repo.ts'
import { directives, readInventory, readModels, readSheets } from '../lib/sheets.ts'

export const control: Control = {
  name: 'modeles',
  summary: 'chaque Modèle a sa fiche, est montré, et ne prend que nos valeurs et nos fichiers',
  of: 'dépôt',
  run() {
    const { models, errors } = readModels()
    const slugs = new Set(models.map((model) => model.slug))
    const { supports } = readInventory()
    const shown = new Set<string>()
    for (const sheet of readSheets().sheets)
      for (const { name, value } of directives(sheet)) {
        if (name !== 'modele') continue
        shown.add(value)
        if (!slugs.has(value)) errors.push(`${sheet.path} : Modèle introuvable, modeles/${value}/`)
      }
    for (const model of models) {
      if (!shown.has(model.slug)) errors.push(`modeles/${model.slug} : aucune Fiche ne le montre`)
      if (!supports[model.support]) errors.push(`modeles/${model.slug}/modele.json : Support inconnu, ${model.support}`)
      const page = read(model.path)
      if (!/<html[^>]* lang="fr"/.test(page) || !/<title>[^<]+<\/title>/.test(page)) errors.push(`${model.path} : il manque lang="fr" ou un titre`)
    }
    for (const path of filesIn('modeles').filter((file) => /\.(html|css)$/.test(file))) errors.push(...faultsOf(path, { mayLink: true }))
    return { errors }
  },
}
