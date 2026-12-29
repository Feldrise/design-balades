import type { Control } from '../lib/controls.ts'
import { faultsOf } from '../lib/pages.ts'
import { filesIn, read } from '../lib/repo.ts'

const FOLDER = 'wordpress/balade-ecologique'

export const control: Control = {
  name: 'extension',
  summary: 'l’extension WordPress ne prend que nos valeurs ; ses compositions ont des classes connues ; deux boutons jaunes, un Conseil, s’affichent',
  of: 'dépôt',
  run() {
    const errors: string[] = []
    const notes: string[] = []
    const files = filesIn(FOLDER)
    const styles = files.filter((path) => path.endsWith('.css'))
    for (const path of styles) errors.push(...faultsOf(path))
    const names = [...styles, ...filesIn('composants')].map(read).join('\n') + read('sorties/css/valeurs.css')
    const known = new Set([...names.matchAll(/\.(bel-[a-z0-9_-]+)/g)].map((match) => match[1]))
    const values = new Set([...names.matchAll(/(--[a-z0-9-]+):/g)].map((match) => match[1]))
    for (const path of styles)
      for (const name of new Set([...read(path).matchAll(/var\((--(?!wp)[a-z0-9-]+)/g)].map((match) => match[1] ?? ''))) if (!values.has(name)) errors.push(`${path} : valeur inconnue, ${name}`)
    for (const path of files.filter((file) => file.includes('/compositions/'))) {
      const content = read(path)
      for (const name of new Set([...content.matchAll(/class(?:Name)?["=:]+([^"]*)"/g)].flatMap((match) => (match[1] ?? '').split(' ')).filter((name) => name.startsWith('bel-')))) if (!known.has(name)) errors.push(`${path} : classe inconnue, ${name}`)
      const yellow = content.match(/wp:button \{"className":"is-style-jaune"/g)?.length ?? 0
      if (yellow > 1) notes.push(`${path} : ${yellow} boutons jaunes, un seul par écran est conseillé`)
    }
    return { errors, notes }
  },
}
