import type { CommandLine } from '../bel.ts'
import { drifts } from '../lib/outputs.ts'
import { Refusal } from '../lib/repo.ts'
import { compareTo, recognise } from '../lib/supports.ts'

export const command: CommandLine = {
  summary: 'dit quelles copies sont en retard dans des Supports : pnpm comparer <chemin>…',
  async run(paths) {
    if (paths.length === 0) throw new Refusal('Donner le chemin d’au moins un Support : pnpm comparer ../balade')
    if ((await drifts()).length > 0) throw new Refusal('Les fichiers générés sont en retard sur les valeurs : lancer « pnpm generer » d’abord.')
    let fine = true
    for (const checkout of await Promise.all(paths.map(recognise)))
      for (const { file, problem, origin } of compareTo(checkout)) {
        fine &&= problem === undefined
        console.log(`${checkout.support.label}, ${file} : ${problem ?? `à jour (commit ${origin})`}`)
      }
    if (!fine) console.log('Pour mettre à jour : pnpm copier <chemin>')
    return fine
  },
}
