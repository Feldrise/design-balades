import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import type { CommandLine } from '../bel.ts'
import type { Report } from '../lib/controls.ts'
import { print, readPrinter } from '../lib/impression.ts'
import { Refusal, ROOT } from '../lib/repo.ts'
import { picture, readVisual, withStudio } from '../lib/visuel.ts'

const HELP = `pnpm bel exporter <Modèle ou productions/dossier>… [--imprimeur <nom>] [--png]

Écrit dans productions/<nom>/ : un PDF CMJN prêt à imprimer pour une affiche, avec un aperçu de son rendu sur le
papier ; un PNG pour une publication, une story ou un en-tête. Puis mesure le fichier produit.
  --imprimeur   les réglages d’imprimeurs/<nom>.json (défaut : standard)
  --png         une image d’une affiche, pour un écran, au lieu de son PDF`

export const command: CommandLine = {
  summary: 'sort une affiche en PDF pour l’imprimeur, une publication en PNG : pnpm bel exporter --aide',
  async run(args) {
    const { values, positionals } = parseArgs({
      args,
      allowPositionals: true,
      options: { imprimeur: { type: 'string', default: 'standard' }, png: { type: 'boolean', default: false }, aide: { type: 'boolean', default: false } },
    })
    if (values.aide) {
      console.log(HELP)
      return true
    }
    if (positionals.length === 0) throw new Refusal(HELP)
    const visuals = positionals.map(readVisual)
    const printer = readPrinter(values.imprimeur)
    return withStudio(async (studio) => {
      let fine = true
      for (const visual of visuals) {
        const folder = `productions/${visual.slug}`
        const save = (name: string, content: Uint8Array) => {
          mkdirSync(join(ROOT, folder), { recursive: true })
          writeFileSync(join(ROOT, folder, name), content)
          console.log(`écrit : ${folder}/${name} (${(content.length / 1e6).toFixed(1).replace('.', ',')} Mo)`)
        }
        let report: Report
        if (visual.papier && !values.png) {
          const result = await print(studio, visual, printer)
          save(`${visual.slug}.pdf`, result.pdf)
          save(`${visual.slug}-apercu-imprime.png`, result.proof)
          report = result.report
        } else {
          const result = await picture(studio, visual)
          save(`${visual.slug}.png`, result.png)
          report = result.report
        }
        for (const error of report.errors) console.log(`    ✖ ${error}`)
        for (const note of report.notes ?? []) console.log(`    · ${note}`)
        if (report.errors.length > 0) {
          fine = false
          console.log('    Ne pas publier : une règle Bloquante n’est pas tenue.')
        }
      }
      return fine
    })
  },
}
