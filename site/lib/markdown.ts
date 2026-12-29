// A piece of a Fiche into HTML: French spacing, links from one Fiche to the next, tables that scroll by themselves.
import { posix } from 'node:path'
import { Marked, type Tokens } from 'marked'
import { at } from './address.ts'

/** Non-breaking spaces and curly apostrophes. Zilla Slab has no narrow space: the ordinary one is used everywhere. */
export const typeset = (text: string) =>
  text
    .replace(/(\p{L})'/gu, '$1’')
    .replace(/ (?=[?!;:»])/g, '\u00a0')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) (?=(?:€|%|px|ms|Ko|Mo|cm|mm|points?|balades|places|janvier)(?![\p{L}]))/gu, '$1\u00a0')

export const anchor = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** A path written in a file of the repository, as an address of the site. */
function addressFrom(from: string, target: string): string {
  if (/^(https?:|mailto:|#)/.test(target)) return target
  const [path = '', hash] = posix.normalize(posix.join(posix.dirname(from), target)).split('#')
  const suffix = hash ? `#${hash}` : ''
  if (path === 'MARQUES.md') return at('/telecharger/')
  if (path.startsWith('fiches/') && path.endsWith('.md')) return at(`/${path.slice('fiches/'.length, -'.md'.length)}/${suffix}`)
  return `https://github.com/Feldrise/design-balades/blob/master/${path}${suffix}`
}

export function html(markdown: string, from: string): string {
  const marked = new Marked({
    gfm: true,
    walkTokens(token) {
      if (token.type === 'text' && !('tokens' in token && token.tokens)) (token as Tokens.Text).text = typeset((token as Tokens.Text).text)
      if (token.type === 'link') (token as Tokens.Link).href = addressFrom(from, (token as Tokens.Link).href)
    },
    renderer: {
      heading({ tokens, depth, text }) {
        return `<h${depth} id="${anchor(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`
      },
      checkbox: () => '',
    },
  })
  let table = 0
  return (marked.parse(markdown.replace(/<!--[\s\S]*?-->\n?/g, '')) as string)
    .replace(/<table>/g, () => `<div class="defile" tabindex="0" role="region" aria-label="Tableau ${++table}"><table>`)
    .replace(/<\/table>/g, '</table></div>')
    // A link that is a whole line of a list: it takes the height of a finger.
    .replace(/<li>(?=<a [^>]*>[^<]*<\/a>\s*<\/li>)/g, '<li class="lien-seul">')
}
