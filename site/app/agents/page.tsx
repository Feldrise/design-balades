import type { Metadata } from 'next'
import { read } from '../../../outils/lib/repo.ts'
import { Shell } from '../../components/shell.tsx'
import { Html, PageTop } from '../../components/ui.tsx'
import { html } from '../../lib/markdown.ts'

export const metadata: Metadata = { title: 'Pour les agents', description: 'Le skill qui mène un agent du Support aux Fiches utiles, et la liste du relecteur.' }

const SKILL = 'skills/design-balades/SKILL.md'
const REVIEW = 'skills/design-balades/relecteur.md'
const RAW = 'https://raw.githubusercontent.com/Feldrise/design-balades/master'

/** Its first title says the name of the page again, and a title of the page is above its own. */
const lowered = (text: string) =>
  text
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/^\s*# .+\n/, '')
    .replace(/^(#+) /gm, '#$1 ')

export default function Agents() {
  return (
    <Shell current="agents">
      <PageTop title="Pour les agents" summary="Donner ces deux textes à un agent suffit pour qu’il produise juste, puis pour qu’un autre relise." scene={{ living: 'mouette', pose: 'loupe', height: 180 }} />
      <div className="largeur">
      <section className="partie">
        <h2 className="bel-titre">Le skill</h2>
        <p>
          À donner avant le travail : <a href={`${RAW}/${SKILL}`}>le texte brut du skill</a>.
        </p>
        <Html className="texte bel-bloc" content={html(lowered(read(SKILL)), SKILL)} />
      </section>
      <section className="partie">
        <h2 className="bel-titre">La relecture</h2>
        <p>
          À donner à un agent qui n’a pas fait le travail : <a href={`${RAW}/${REVIEW}`}>le texte brut de la liste</a>.
        </p>
        <Html className="texte bel-bloc" content={html(lowered(read(REVIEW)), REVIEW)} />
      </section>
      </div>
    </Shell>
  )
}
