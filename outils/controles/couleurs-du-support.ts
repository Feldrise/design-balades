import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Control } from '../lib/controls.ts'
import { colorsWritten } from '../lib/colors.ts'
import { git } from '../lib/repo.ts'
import { isColor, readValues } from '../lib/values.ts'

/** Beyond, the list hides more than it shows. */
const SHOWN = 40

export const control: Control = {
  name: 'couleurs-du-support',
  summary: 'le Support n’écrit aucune couleur à la main',
  of: 'support',
  run({ checkout: { support, path } }) {
    const ours = new Set(readValues().values.filter(isColor).map((color) => color.hex))
    const copied = new Set(support.copies.map((copy) => copy.to))
    const errors: string[] = []
    for (const file of git(path, 'ls-files', '-co', '--exclude-standard', '-z').split('\0')) {
      const isCode = support.code.files.test(file) && !support.code.except?.test(file) && !copied.has(file)
      if (!isCode && !support.texts.test(file)) continue
      let content: string
      try {
        content = readFileSync(join(path, file), 'utf8')
      } catch {
        continue // Deleted, not committed yet
      }
      content.split('\n').forEach((line, index) => {
        const found = isCode ? support.code.colors.flatMap((pattern) => [...line.matchAll(new RegExp(pattern, 'g'))].map((match) => match[0])) : colorsWritten(line, ours)
        for (const color of found) errors.push(`${file}:${index + 1} : ${color}`)
      })
    }
    const hidden = errors.length - SHOWN
    return {
      errors: hidden > 0 ? [...errors.slice(0, SHOWN), `… et ${hidden} autres (${errors.length} en tout)`] : errors,
      notes: errors.length > 0 ? ['Dans le code, prendre la couleur du fichier copié. Dans un e-mail ou une page web, seules nos valeurs s’écrivent en dur.'] : [],
    }
  },
}
