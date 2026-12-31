import type { Metadata } from 'next'
import { SheetBody } from '../../../components/sheet.tsx'
import { Doors, openingOf } from '../../../components/door.tsx'
import { Shell } from '../../../components/shell.tsx'
import { Character, Icon, PageTop } from '../../../components/ui.tsx'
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
      <PageTop
        title={typeset(sheet.title)}
        summary={typeset(sheet.summary)}
        before={
          <p className="retour">
            <a href={at(`/${section?.slug}/`)}>
              <Icon name="arrow-left" />
              {section?.title}
            </a>
          </p>
        }
        after={supports && <p className="haut__ou">Où on le trouve : {typeset(supports.join(', '))}.</p>}
        aside={<Character pose="dos" flipped height={150} />}
      />
      <div className="largeur fiche">
        <nav className="fiche__nav" aria-label="Dans cette partie" data-pagefind-ignore="">
          {list}
        </nav>
        <article>
          <div className="feuille">
            <SheetBody sheet={sheet} />
          </div>
          {next && (
            <section className="suite">
              <h2 className="bel-titre">À lire ensuite</h2>
              <Doors openings={[openingOf(next)]} />
            </section>
          )}
        </article>
      </div>
    </Shell>
  )
}
