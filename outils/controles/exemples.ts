import type { Control } from '../lib/controls.ts'
import { faultsOf } from '../lib/pages.ts'
import { exists, filesIn } from '../lib/repo.ts'
import { directives, examplePath, EXAMPLES, readSheets } from '../lib/sheets.ts'

export const control: Control = {
  name: 'exemples',
  summary: 'chaque exemple existe, est montré, et ne prend que nos valeurs ; les composants aussi',
  of: 'dépôt',
  run() {
    const errors: string[] = []
    const shown = new Set<string>()
    for (const sheet of readSheets().sheets)
      for (const { name, value } of directives(sheet)) {
        if (!EXAMPLES.includes(name)) continue
        const path = examplePath(sheet, value)
        shown.add(path)
        if (!exists(path)) errors.push(`${sheet.path} : exemple introuvable, ${path}`)
      }
    for (const path of filesIn('exemples')) {
      if (!shown.has(path)) errors.push(`${path} : aucune Fiche ne le montre`)
      errors.push(...faultsOf(path))
    }
    for (const path of filesIn('composants')) errors.push(...faultsOf(path))
    return { errors }
  },
}
