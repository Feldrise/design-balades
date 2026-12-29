// What several pages share: a header, a footer. Each one is written once in `morceaux/` and copied by « pnpm generer » where a
// page calls it, between two marks: <!-- morceau: app-entete, ici: Balades --> … <!-- /morceau -->.
import { exists, read, Refusal } from './repo.ts'

const FOLDER = 'morceaux'
const MARK = /(<!-- morceau: ([a-z-]+)(?:, ici: ([^>]+?))? -->)[\s\S]*?(<!-- \/morceau -->)/g

/** The page as its pieces are now. `ici` names the link of the page itself. */
export function assembled(path: string): string {
  // A piece is written from the root; a page is some folders deeper.
  const up = '../'.repeat(path.split('/').length - 1)
  return read(path).replace(MARK, (_, start: string, name: string, here: string | undefined, end: string) => {
    const piece = `${FOLDER}/${name}.html`
    if (!exists(piece)) throw new Refusal(`${path} : morceau introuvable, ${piece}`)
    let content = read(piece).trim().replace(/(src="|href="|url\()(assets|modeles)\//g, `$1${up}$2/`)
    if (here) {
      let found = false
      content = content.replace(/<a ([^>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (link, attributes: string, inside: string) => {
        if (inside.replace(/<[^>]+>/g, '').trim() !== here) return link
        found = true
        return `<a ${attributes} aria-current="page">${inside}</a>`
      })
      if (!found) throw new Refusal(`${path} : ${piece} n’a pas de lien « ${here} »`)
    }
    return `${start}\n${content}\n${end}`
  })
}

export const usesPieces = (path: string) => path.endsWith('.html') && read(path).includes('<!-- morceau: ')
