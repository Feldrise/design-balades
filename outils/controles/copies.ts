import type { Control } from '../lib/controls.ts'
import { compareTo } from '../lib/supports.ts'

export const control: Control = {
  name: 'copies',
  summary: 'les fichiers copiés dans le Support sont à jour',
  of: 'support',
  run({ checkout }) {
    const late = compareTo(checkout).filter((copy) => copy.problem)
    return { errors: late.map((copy) => `${copy.file} : ${copy.problem}`), notes: late.length > 0 ? ['Lancer « pnpm copier <chemin> ».'] : [] }
  },
}
