import type { Control } from '../lib/controls.ts'
import { launch } from '../lib/launch.ts'
import { ROOT } from '../lib/repo.ts'

export const control: Control = {
  name: 'types',
  summary: 'le code des outils et du site est bien typé',
  of: 'dépôt',
  async run() {
    const { code, output } = await launch([process.execPath, 'node_modules/typescript/bin/tsc', '-p', '.'], ROOT)
    return { errors: code === 0 ? [] : [output] }
  },
}
