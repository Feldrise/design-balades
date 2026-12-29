import type { Control } from '../lib/controls.ts'
import { readValues } from '../lib/values.ts'

export const control: Control = {
  name: 'contrastes',
  summary: 'les valeurs sont bien écrites, et chaque paire de contraste tient son seuil',
  of: 'dépôt',
  run: () => ({ errors: readValues().errors }),
}
