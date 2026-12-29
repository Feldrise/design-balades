import type { Control } from '../lib/controls.ts'
import { read } from '../lib/repo.ts'
import { RULES, rulesIn } from '../lib/sheets.ts'
import { SKILL } from '../sorties/skill.ts'

export const control: Control = {
  name: 'regles',
  summary: 'les règles Bloquantes du skill sont celles de la Fiche de règles',
  of: 'dépôt',
  run() {
    const reference = rulesIn(read(RULES)).filter((rule) => rule.level === 'Bloquant')
    const carried = rulesIn(read(SKILL)).filter((rule) => rule.level === 'Bloquant')
    const errors = reference.length === 0 ? [`${RULES} : aucune règle Bloquante trouvée`] : []
    const texts = new Set(carried.map((rule) => rule.text))
    for (const rule of reference) if (!texts.has(rule.text)) errors.push(`« ${rule.name} » n’est pas la même dans le skill : lancer « pnpm generer »`)
    const names = new Set(reference.map((rule) => rule.name))
    for (const rule of carried) if (!names.has(rule.name)) errors.push(`« ${rule.name} » est dans le skill et pas dans ${RULES}`)
    return { errors }
  },
}
