import type { Control } from '../lib/controls.ts'
import { drifts } from '../lib/outputs.ts'

export const control: Control = {
  name: 'sorties',
  summary: 'les fichiers générés correspondent aux valeurs et aux Fiches',
  of: 'dépôt',
  async run() {
    const changes = await drifts()
    return { errors: changes.map(({ path, reason }) => `${path} : ${reason}`), notes: changes.length > 0 ? ['Lancer « pnpm generer ».'] : [] }
  },
}
