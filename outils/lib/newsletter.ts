// The newsletter of the month, from `modeles/newsletter/contenu.json`: the blocks of MailPoet's own editor (format read in
// its version 5.48.0), and the same blocks drawn as a page, as its renderer does. One list of blocks makes both.
import { read, Refusal } from './repo.ts'
import type { Value } from './values.ts'

export const NEWSLETTER = 'modeles/newsletter'

interface Photo {
  photo: string
  /** In px, as shown; the file is twice as large. */
  cadrage: [number, number]
}
interface Ramble {
  titre: string
  lien: string
  infos: string
  prix: string
  date: string
}
export interface Content {
  sujet: string
  apercu: string
  /** Where the images are served from. */
  images: string
  programme: string
  enTete: { modele: string; alt: string }
  bonjour: { titre: string; texte: string }
  prochaine: Photo & Ramble & { texte: string; bouton: string }
  ensuite: { titre: string; balades: Ramble[]; bouton: string }
  guetter: Photo & { titre: string; texte: string }
  pied: { texte: string }
}
/** A price or an hour is never cut from its unit, nor a question from its mark. */
const typeset = (text: string) => text.replace(/ (?=[€?!:;»]|h\b)/g, '\u00a0').replace(/(« |Dès )/g, (start) => `${start.trimEnd()}\u00a0`)
export const readContent = () => JSON.parse(typeset(read(`${NEWSLETTER}/contenu.json`)).replace(/"\u00a0:/g, '":')) as Content

/** The images it shows, in formats that every mailbox reads: `pnpm bel newsletter` makes them. */
export const imagesOf = (content: Content) => ({ logo: 'logo.png', header: 'en-tete.jpg', next: `${content.prochaine.photo}.jpg`, watch: `${content.guetter.photo}.jpg` })

/** The width of a MailPoet e-mail, and its side margins. */
const WIDTH = 660

type Style = Record<string, string>
type Block =
  | { type: 'container'; orientation: 'vertical' | 'horizontal'; columnLayout?: string | false; image: { src: null; display: 'scale' }; styles: { block: Style }; blocks: Block[] }
  | { type: 'text'; text: string }
  | { type: 'image'; link: string; src: string; alt: string; fullWidth: boolean; width: string; height: string; styles: { block: Style } }
  | { type: 'button'; text: string; url: string; styles: { block: Style } }
  | { type: 'spacer'; styles: { block: Style } }
  | { type: 'divider'; styles: { block: Style } }
  | { type: 'header' | 'footer'; text: string; styles: { block: Style; text: Style; link: Style } }

/** How a value is written: in full for a mailbox, by its name on our page. */
export type Get = (name: string) => string

export function getter(values: Value[]): Get {
  const known = new Map(values.map((value) => [value.name, value]))
  return (name) => {
    const value = known.get(name)
    if (!value) throw new Refusal(`MailPoet a besoin de la valeur « ${name} ».`)
    if (value.type === 'color') return value.hex
    // MailPoet asks for one family of its own list and adds the fallbacks itself; its sizes are in px.
    return value.type === 'fontFamily' ? (value.families[0] ?? '') : `${value.value}${value.unit}`
  }
}

/** The global styles, and those of a new button and of a new divider in its editor. */
export function stylesOf(get: Get) {
  const fontFamily = get('police-texte')
  const ink = get('couleur-encre')
  const title = (size: string) => ({ fontColor: ink, fontFamily, fontSize: get(size), lineHeight: '1.2' })
  const button: Style = {
    backgroundColor: get('couleur-jaune'),
    borderColor: ink,
    borderWidth: '2px',
    borderRadius: get('coin-bouton'),
    borderStyle: 'solid',
    width: '240px',
    lineHeight: '48px',
    fontColor: ink,
    fontFamily,
    fontSize: get('texte-17'),
    fontWeight: 'bold',
    textAlign: 'left',
  }
  const divider: Style = { backgroundColor: 'transparent', padding: get('espace-12'), borderStyle: 'solid', borderWidth: '1px', borderColor: get('couleur-filet') }
  return {
    globalStyles: {
      text: { fontColor: ink, fontFamily, fontSize: get('texte-16'), lineHeight: '1.6' },
      h1: title('texte-35'),
      h2: title('texte-26'),
      h3: title('texte-20'),
      link: { fontColor: get('couleur-vert'), textDecoration: 'underline' },
      wrapper: { backgroundColor: get('couleur-surface') },
      body: { backgroundColor: get('couleur-fond') },
    },
    blockDefaults: { button: { styles: { block: button } }, divider: { styles: { block: divider } } },
  }
}

/** A link alone on its line, tall enough for a finger. MailPoet keeps the style of a link; Outlook on Windows ignores the padding. */
const TALL = 'display: inline-block; padding: 11px 0'
const strong = (text: string) => `<strong>${text}</strong>`
/** MailPoet unbolds every title: the weight is in the words. */
const heading = (level: 1 | 2 | 3, text: string) => `<h${level}>${strong(text)}</h${level}>`

function blocksOf(content: Content, get: Get): Block[] {
  const { blockDefaults } = stylesOf(get)
  const [page, paper, green, white] = [get('couleur-fond'), get('couleur-surface'), get('couleur-vert'), get('couleur-surface')]
  const images = imagesOf(content)
  const row = (color: string, columns: Block[][], columnLayout: string | false = false): Block => ({
    type: 'container',
    orientation: 'horizontal',
    columnLayout,
    image: { src: null, display: 'scale' },
    styles: { block: { backgroundColor: color } },
    blocks: columns.map((blocks): Block => ({ type: 'container', orientation: 'vertical', image: { src: null, display: 'scale' }, styles: { block: { backgroundColor: 'transparent' } }, blocks })),
  })
  const text = (html: string): Block => ({ type: 'text', text: html })
  const image = (file: string, alt: string, [width, height]: [number, number], link: string, fullWidth: boolean): Block => ({
    type: 'image',
    link,
    src: content.images + file,
    alt,
    fullWidth,
    // The real size of the file, as its editor writes it.
    width: `${width}px`,
    height: `${height}px`,
    styles: { block: { textAlign: 'left' } },
  })
  const space = (height: string): Block => ({ type: 'spacer', styles: { block: { backgroundColor: 'transparent', height: get(height) } } })
  const button = (label: string, url: string, own: Style = {}): Block => ({ type: 'button', text: label, url, styles: { block: { ...blockDefaults.button.styles.block, ...own } } })
  const rule: Block = { type: 'divider', styles: blockDefaults.divider.styles }
  const { bonjour, prochaine, ensuite, guetter, pied } = content
  const link = ({ lien, titre }: Ramble) => heading(3, `<a href="${lien}" style="${TALL}">${titre}</a>`)
  return [
    row(page, [[space('espace-16'), image(images.logo, 'Balade EcoLogique', [160, 47], content.programme, false), space('espace-8')]]),
    row(paper, [[image(images.header, content.enTete.alt, [WIDTH, WIDTH / 2], content.programme, true)]]),
    row(paper, [[space('espace-16'), text(`${heading(1, bonjour.titre)}<p>${bonjour.texte}</p>`), space('espace-16')]]),
    row(paper, [
      [
        image(images.next, altOf(prochaine.photo), prochaine.cadrage, prochaine.lien, true),
        space('espace-8'),
        text(`${heading(2, prochaine.date)}${link(prochaine)}<p>${prochaine.infos}<br>${strong(prochaine.prix)}</p>`),
        text(`<p>${prochaine.texte}</p>`),
        button(prochaine.bouton, prochaine.lien),
        space('espace-32'),
      ],
    ]),
    row(paper, [[text(heading(2, ensuite.titre)), rule]]),
    ...ensuite.balades.flatMap((ramble) => [row(paper, [[text(`<h3><strong style="display: inline-block; padding-top: 11px">${ramble.date}</strong></h3>`)], [text(`${link(ramble)}<p>${ramble.infos}<br>${strong(ramble.prix)}</p>`)]], '1_2'), row(paper, [[rule]])]),
    row(paper, [[button(ensuite.bouton, content.programme, { backgroundColor: paper, borderColor: green, fontColor: green }), space('espace-32')]]),
    row(page, [[space('espace-24')]]),
    row(page, [[image(images.watch, altOf(guetter.photo), guetter.cadrage, '', false)], [text(`${heading(2, guetter.titre)}<p>${guetter.texte}</p>`)]], '1_2'),
    row(page, [[space('espace-24')]]),
    row(green, [
      [
        space('espace-12'),
        {
          type: 'footer',
          // MailPoet drops the paragraphs of a footer: each link takes its own line.
          text: [pied.texte, ...LINKS.map(([address, label]) => `<a href="[link:${address}]" style="${TALL}">${label}</a>`)].join('<br>'),
          styles: {
            block: { backgroundColor: 'transparent' },
            text: { fontColor: white, fontFamily: get('police-texte'), fontSize: get('texte-14'), textAlign: 'left' },
            link: { fontColor: white, textDecoration: 'underline' },
          },
        },
        space('espace-12'),
      ],
    ]),
  ]
}

/** The addresses MailPoet fills in for each reader. The last one is required by law. */
const LINKS = [
  ['newsletter_view_in_browser_url', 'Lire dans le navigateur'],
  ['subscription_manage_url', 'Gérer mon abonnement'],
  ['subscription_unsubscribe_url', 'Me désabonner'],
]

const altOf = (photo: string) => (JSON.parse(read(`assets/photos/${photo}.json`)) as { alt: string }).alt

/** What MailPoet imports in « Modèles », « Importer un modèle ». */
export function template(content: Content, get: Get) {
  return {
    name: `Balade EcoLogique, ${content.sujet.toLowerCase()}`,
    categories: JSON.stringify(['standard', 'saved']),
    readonly: 0,
    body: {
      content: { type: 'container', orientation: 'vertical', image: { src: null, display: 'scale' }, styles: { block: { backgroundColor: 'transparent' } }, blocks: blocksOf(content, get) },
      ...stylesOf(get),
    },
  }
}

/** The same blocks as a page: tables, columns that stack on a phone, the margins of MailPoet. */
export function page(content: Content): string {
  const get: Get = (name) => `var(--${name})`
  const css = (style: Style) =>
    Object.entries(style)
      .map(([name, value]) => `${name === 'fontColor' ? 'color' : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}: ${value}`)
      .join('; ')
  const local = (html: string) => html.replace(/href="\[link:[^"]+"/g, 'href="#"')
  const draw = (block: Block, column = WIDTH): string => {
    switch (block.type) {
      case 'container':
        return ''
      case 'text':
        return `<tr><td class="marge">${local(block.text)}</td></tr>`
      case 'spacer':
        return `<tr><td style="height: ${block.styles.block.height}"></td></tr>`
      case 'divider': {
        const { padding, borderWidth, borderColor } = block.styles.block
        return `<tr><td style="padding: ${padding} 20px"><div style="border-top: ${borderWidth} solid ${borderColor}"></div></td></tr>`
      }
      case 'button': {
        const { textAlign, width, ...style } = block.styles.block
        return `<tr><td class="marge" style="text-align: ${textAlign}"><a class="bouton" href="${block.url}" style="${css({ ...style, width: width ?? '' })}">${block.text}</a></td></tr>`
      }
      case 'image': {
        const width = Math.min(Number.parseInt(block.width, 10), block.fullWidth ? column : column - 40)
        const picture = `<img src="${block.src.slice(content.images.length)}" width="${width}" alt="${block.alt}">`
        return `<tr><td${block.fullWidth ? '' : ' class="marge"'}>${block.link ? `<a class="image" href="${block.link}">${picture}</a>` : picture}</td></tr>`
      }
      default:
        return `<tr><td class="marge pied" style="${css(block.styles.text)}">${local(block.text)}</td></tr>`
    }
  }
  const table = (blocks: Block[], width: number) => `<table role="presentation" class="colonne" style="max-width: ${width}px">${blocks.map((block) => draw(block, width)).join('')}</table>`
  const rows = blocksOf(content, get).map((block) => {
    if (block.type !== 'container') return ''
    const widths = block.columnLayout === '1_2' ? [WIDTH / 3, (WIDTH * 2) / 3] : [WIDTH]
    return `<tr><td style="background: ${block.styles.block.backgroundColor}; font-size: 0">${block.blocks.map((column, index) => (column.type === 'container' ? table(column.blocks, widths[index] ?? WIDTH) : '')).join('')}</td></tr>`
  })
  const { globalStyles } = stylesOf(get)
  const rules = (['h1', 'h2', 'h3'] as const).map((level) => `${level} { margin: 0 0 0.3em; font-weight: 400; ${css(globalStyles[level])} }`)
  return `<!doctype html>
<!-- Généré par « pnpm generer » depuis contenu.json : ne pas modifier à la main. -->
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${content.sujet}</title>
<link rel="stylesheet" href="../../sorties/css/valeurs.css">
<link rel="stylesheet" href="../../composants/base.css">
<style>
body { margin: 0; background: ${globalStyles.body.backgroundColor}; ${css(globalStyles.text)} }
table { border-collapse: collapse; width: 100% }
td { padding: 0; text-align: left }
main > table { max-width: ${WIDTH}px; margin: 0 auto }
.colonne { display: inline-table; vertical-align: top; ${css(globalStyles.text)} }
.marge { padding: 10px 20px }
${rules.join('\n')}
p { margin: 0 }
p + p { margin-top: 1em }
a { color: ${globalStyles.link.fontColor} }
.pied a { color: inherit; word-break: break-word }
.image, img { display: block }
img { max-width: 100%; height: auto }
.bouton { display: inline-block; box-sizing: border-box; max-width: 100%; text-align: center; text-decoration: none }
@media (max-width: 599px) {
  .colonne { max-width: 100% !important }
  .bouton { width: 100% !important }
}
</style>
</head>
<body>
<main>
<table role="presentation">
${rows.join('\n')}
</table>
</main>
</body>
</html>
`
}
