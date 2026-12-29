import type { CommandLine } from '../bel.ts'
import { drifts } from '../lib/outputs.ts'
import { Refusal } from '../lib/repo.ts'
import { copyTo, recognise } from '../lib/supports.ts'

export const command: CommandLine = {
  summary: 'copie les fichiers générés dans des Supports : pnpm copier <chemin>…',
  async run(paths) {
    if (paths.length === 0) throw new Refusal('Donner le chemin d’au moins un Support : pnpm copier ../balade')
    if ((await drifts()).length > 0) throw new Refusal('Les fichiers générés sont en retard sur les valeurs : lancer « pnpm generer » d’abord.')
    for (const checkout of await Promise.all(paths.map(recognise)))
      for (const file of copyTo(checkout)) console.log(`copié dans ${checkout.support.label} : ${file}`)
    return true
  },
}
