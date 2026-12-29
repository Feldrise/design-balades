import { statSync } from 'node:fs'
import { join } from 'node:path'
import type { Control } from '../lib/controls.ts'
import { exists, filesIn, read, ROOT } from '../lib/repo.ts'
import { readValues } from '../lib/values.ts'

interface Card {
  alt?: string
  origine?: string
  personne?: boolean
  accord?: string
  nom?: string
  etat?: string
  regarde?: string
}

const card = (image: string) => image.replace(/\.[a-z]+$/, '.json')
const isImage = (path: string) => /\.(webp|jpe?g|png|avif|svg)$/.test(path)

export const control: Control = {
  name: 'images',
  summary: 'chaque photo et chaque pose a sa fiche : origine, accord, texte de remplacement',
  of: 'dépôt',
  run() {
    const errors: string[] = []
    const heavy: string[] = []
    const limit = readValues().values.find((value) => value.name === 'seuil-photo')
    for (const path of filesIn('assets/photos').filter(isImage)) {
      if (!exists(card(path))) {
        errors.push(`${path} : il manque sa fiche, ${card(path)}`)
        continue
      }
      const { alt, origine, personne, accord } = JSON.parse(read(card(path))) as Card
      if (!alt || !origine || personne === undefined) errors.push(`${card(path)} : il manque « alt », « origine » ou « personne »`)
      if (personne && !accord) errors.push(`${card(path)} : une personne reconnaissable demande un « accord »`)
      const weight = statSync(join(ROOT, path)).size / 1000
      if (limit?.type === 'number' && weight > limit.value) heavy.push(`${path} : ${Math.round(weight)} Ko, seuil ${limit.value} Ko`)
    }
    for (const path of filesIn('assets/personnages').filter(isImage)) {
      const { nom, alt, etat, regarde } = exists(card(path)) ? (JSON.parse(read(card(path))) as Card) : {}
      if (!nom || !alt || !regarde || (etat !== 'croquis' && etat !== 'dessin')) errors.push(`${path} : sa fiche ${card(path)} dit « nom », « alt », « regarde » et « etat » (croquis ou dessin)`)
    }
    return { errors, notes: heavy }
  },
}
