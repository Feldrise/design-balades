import type { Metadata } from 'next'
import { Doors, openingOf } from '../../components/door.tsx'
import { Shell } from '../../components/shell.tsx'
import { PageTop, type Scene } from '../../components/ui.tsx'
import { comingIn, SECTIONS, sheetsOf } from '../../lib/content.ts'
import { typeset } from '../../lib/markdown.ts'

interface Props {
  params: Promise<{ part: string }>
}
const SCENES: Record<string, Scene> = {
  identite: { living: 'bergeronnette', pose: 'assis', height: 250 },
  montrer: { living: 'cerf', pose: 'dos', height: 280 },
  'se-reperer': { living: 'mouette', pose: 'loupe', height: 180 },
  ecrire: { living: 'rouge-gorge', pose: 'couche', height: 270, behind: true },
}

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
  return (
    <Shell current={section.slug}>
      <PageTop title={section.title} summary={section.summary} scene={SCENES[section.slug]} />
      <div className="largeur">
        {section.groups.map(({ part, title }) => {
          const coming = comingIn(part)
          return (
            <section key={part} id={part} className="partie">
              {title && <h2 className="bel-titre">{title}</h2>}
              <Doors openings={sheetsOf(part).map(openingOf)} level={title ? 3 : 2} layout="larges" />
              {coming.length > 0 && (
                <>
                  <h2 className="bel-titre partie__avenir">À venir</h2>
                  <p>{coming.map((entry) => typeset(entry.nom)).join(', ')}.</p>
                </>
              )}
            </section>
          )
        })}
      </div>
    </Shell>
  )
}
