import type { Metadata } from 'next'
import { SheetBody } from '../../../components/sheet.tsx'
import { Shell } from '../../../components/shell.tsx'
import { Icon } from '../../../components/ui.tsx'
import { at } from '../../../lib/address.ts'
import { addressOf, INVENTORY, sectionOf, sheetNamed, SHEETS, sheetsOf } from '../../../lib/content.ts'
import { typeset } from '../../../lib/markdown.ts'

interface Props {
  params: Promise<{ part: string; slug: string }>
}

export const dynamicParams = false
export const generateStaticParams = () => SHEETS.map(({ part, slug }) => ({ part, slug }))

const find = async ({ params }: Props) => {
  const { part, slug } = await params
  const sheet = sheetNamed(`${part}/${slug}`)
  if (!sheet) throw new Error(`Fiche inconnue : ${part}/${slug}`)
  return sheet
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, summary } = await find(props)
  return { title: typeset(title), description: typeset(summary) }
}

export default async function SheetPage(props: Props) {
  const sheet = await find(props)
  const section = sectionOf(sheet.part)
  const neighbours = sheetsOf(sheet.part)
  const next = SHEETS[SHEETS.indexOf(sheet) + 1]
  const supports = INVENTORY.entrees.find((entry) => entry.fiche === sheet.id)?.supports.map((support) => INVENTORY.supports[support])
  const list = (
    <ul>
      {neighbours.map((other) => (
        <li key={other.id}>
          <a href={at(addressOf(other))} aria-current={other === sheet ? 'page' : undefined}>
            {typeset(other.title)}
          </a>
        </li>
      ))}
    </ul>
  )
  return (
    <Shell current={sheet.part}>
      <p className="retour">
        <a href={at(`/${section?.slug}/`)}>
          <Icon name="arrow-left" />
          {section?.title}
        </a>
      </p>
      <div className="fiche">
        <nav className="fiche__nav" aria-label="Dans cette partie" data-pagefind-ignore="">
          {list}
        </nav>
        <article>
          <h1 className="bel-titre" data-pagefind-weight="10">
            {typeset(sheet.title)}
          </h1>
          <p className="chapeau">{typeset(sheet.summary)}</p>
          {supports && <p className="mention">Où on le trouve : {typeset(supports.join(', '))}.</p>}
          <SheetBody sheet={sheet} />
          {next && (
            <p className="suite">
              À lire ensuite : <a href={at(addressOf(next))}>{typeset(next.title)}</a>
            </p>
          )}
        </article>
      </div>
    </Shell>
  )
}
