import { statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import type { Control } from '../lib/controls.ts'
import { read, ROOT } from '../lib/repo.ts'
import { readValues } from '../lib/values.ts'
import { emailName, emailPages } from '../sorties/emails.ts'

export const control: Control = {
  name: 'emails',
  summary: 'chaque e-mail se lit sans image ni feuille de style et demande à rester clair ; son poids, affiché',
  of: 'dépôt',
  run() {
    const errors: string[] = []
    const notes: string[] = []
    const limit = readValues().values.find((value) => value.name === 'seuil-email')
    for (const path of emailPages()) {
      const name = `email-${emailName(path)}`
      const page = read(path)
      const images = [...page.matchAll(/<img [^>]*>/g)].map(([image]) => image)
      if (images.some((image) => !/ alt="[^"]*"/.test(image))) errors.push(`${name} : une image sans texte de remplacement`)
      if (images.some((image) => !/ width="\d+"/.test(image))) errors.push(`${name} : une image sans largeur, qu’Outlook montre en taille réelle`)
      if (!page.includes('content="light only"')) errors.push(`${name} : il ne demande pas à rester clair`)
      if (/ class="/.test(page)) errors.push(`${name} : une classe, que la messagerie ne connaît pas ; le style s’écrit sur l’élément`)
      const files = new Set(images.flatMap((image) => / src="([^"]+)"/.exec(image)?.[1] ?? []))
      const bytes = Buffer.byteLength(page) + [...files].reduce((sum, file) => sum + statSync(join(ROOT, normalize(join(dirname(path), file)))).size, 0)
      if (limit?.type === 'number') notes.push(`${name} : ${Math.round(bytes / 1000)} Ko, images comprises, seuil ${limit.value} Ko${bytes / 1000 > limit.value ? ', dépassé' : ''}`)
    }
    return { errors, notes }
  },
}
