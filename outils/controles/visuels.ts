import { statSync } from 'node:fs'
import { join } from 'node:path'
import type { Control } from '../lib/controls.ts'
import { print, readPrinter } from '../lib/impression.ts'
import { imagesOf, NEWSLETTER, readContent } from '../lib/newsletter.ts'
import { filesIn, ROOT } from '../lib/repo.ts'
import { readModels } from '../lib/sheets.ts'
import { readValues } from '../lib/values.ts'
import { picture, readVisual, withStudio } from '../lib/visuel.ts'

/** The newsletter as it is received: its text, and the images it asks for. */
function newsletterWeight(): string {
  const files = [`${NEWSLETTER}/index.html`, ...Object.values(imagesOf(readContent())).map((name) => `${NEWSLETTER}/${name}`)]
  const kilobytes = Math.round(files.reduce((sum, file) => sum + statSync(join(ROOT, file)).size, 0) / 1000)
  const limit = readValues().values.find((value) => value.name === 'seuil-newsletter')
  const most = limit?.type === 'number' ? limit.value : 0
  return `newsletter, images comprises : ${kilobytes} Ko, seuil ${most} Ko${kilobytes > most ? ', dépassé' : ''}`
}

export const control: Control = {
  name: 'visuels',
  summary: 'chaque Modèle de Montrer s’exporte : tailles, contrastes et QR code bloquent ; encre et photos s’affichent',
  of: 'dépôt',
  fullOnly: true,
  heavy: true,
  async run() {
    const visuals = readModels().models.filter((model) => model.papier || model.pixels).map((model) => readVisual(model.slug))
    const reports = await withStudio((studio) =>
      Promise.all(visuals.map(async (visual) => ({ visual, report: (visual.papier ? await print(studio, visual, readPrinter('standard')) : await picture(studio, visual)).report }))),
    )
    const lines = (kind: 'errors' | 'notes') => reports.flatMap(({ visual, report }) => (report[kind] ?? []).map((line) => `${visual.slug}, ${line}`))
    return { errors: lines('errors'), notes: [...lines('notes'), ...(filesIn(NEWSLETTER).length > 0 ? [newsletterWeight()] : [])] }
  },
}
