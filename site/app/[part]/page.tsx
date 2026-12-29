import type { Metadata } from 'next'
import { Shell } from '../../components/shell.tsx'
import { Character, PageHead, Rows } from '../../components/ui.tsx'
import { addressOf, comingIn, SECTIONS, sheetsOf } from '../../lib/content.ts'
import { typeset } from '../../lib/markdown.ts'

interface Props {
  params: Promise<{ part: string }>
}
/** On the right of the title, and turned towards it. */
const POSES: Record<string, string> = { identite: 'assis', montrer: 'dos', 'se-reperer': 'loupe', ecrire: 'couche' }

export const dynamicParams = false
export const generateStaticParams = () => SECTIONS.map(({ slug }) => ({ part: slug }))

const find = async ({ params }: Props) => {
  const { part } = await params
  const section = SECTIONS.find(({ slug }) => slug === part)
  if (!section) throw new Error(`Section inconnue : ${part}`)
  return section
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, summary } = await find(props)
  return { title, description: summary }
}

export default async function SectionPage(props: Props) {
  const section = await find(props)
  const pose = POSES[section.slug]
  return (
    <Shell current={section.slug}>
      <PageHead title={section.title} summary={section.summary}>
        {pose && <Character pose={pose} flipped height={pose === 'couche' ? 96 : 150} />}
      </PageHead>
      {section.groups.map(({ part, title }) => {
        const coming = comingIn(part)
        return (
          <section key={part} id={part} className="partie">
            {title && <h2 className="bel-titre">{title}</h2>}
            <Rows rows={sheetsOf(part).map((sheet) => ({ title: typeset(sheet.title), summary: typeset(sheet.summary), address: addressOf(sheet) }))} />
            {coming.length > 0 && (
              <>
                <h2 className="bel-titre partie__avenir">À venir</h2>
                <p>{coming.map((entry) => typeset(entry.nom)).join(', ')}.</p>
              </>
            )}
          </section>
        )
      })}
    </Shell>
  )
}
