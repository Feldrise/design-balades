// The six e-mails ready to be taken by the API: the Modèles, with every value written out. Gmail and Outlook read neither the
// variables of CSS nor a style sheet.
import type { Output } from '../lib/outputs.ts'
import { assembled } from '../lib/pieces.ts'
import { filesIn, Refusal } from '../lib/repo.ts'
import type { Value } from '../lib/values.ts'

const START = `<!-- Point de départ d’un gabarit de l’API, généré depuis modeles/ par « pnpm generer » : à reprendre là-bas, pas à modifier ici.
Les parties entre « morceau » et « /morceau » sont les mêmes dans les six : dans l’API, elles s’écrivent une seule fois.
Les images sont dans assets/email/. -->`

export const emailPages = () => filesIn('modeles').filter((path) => /^modeles\/email-[a-z-]+\/index\.html$/.test(path))
export const emailName = (path: string) => path.split('/')[1]?.slice('email-'.length) ?? ''

function written(value: Value): string {
  if (value.type === 'color') return value.hex
  // Inside style="…": single quotes.
  if (value.type === 'fontFamily') return value.families.map((family) => (family.includes(' ') ? `'${family}'` : family)).join(', ')
  return `${value.value}${value.unit}`
}

export const output: Output = {
  name: 'E-mails',
  files(values) {
    const known = new Map(values.map((value) => [value.name, value]))
    return emailPages().map((path) => ({
      path: `sorties/email/${emailName(path)}.html`,
      content: assembled(path)
        .replace(/^\s*<link [^>]*>\n/gm, '')
        .replace('<!doctype html>', `<!doctype html>\n${START}`)
        .replaceAll('../../assets/email/', '')
        .replace(/var\(--([a-z0-9-]+)\)/g, (_, name: string) => {
          const value = known.get(name)
          if (!value) throw new Refusal(`${path} : valeur inconnue, --${name}`)
          return written(value)
        }),
    }))
  },
}
