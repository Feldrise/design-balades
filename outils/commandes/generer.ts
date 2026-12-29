import type { CommandLine } from '../bel.ts'
import { write } from '../lib/outputs.ts'

export const command: CommandLine = {
  summary: 'écrit les fichiers générés depuis les valeurs et les Fiches',
  async run() {
    const changes = await write()
    for (const { path, reason } of changes) console.log(`${reason === 'à retirer' ? 'retiré' : 'écrit'} : ${path}`)
    if (changes.length === 0) console.log('Tout est déjà à jour.')
    return true
  },
}
