import type { Entry } from '../../outils/lib/sheets.ts'
import { at } from '../lib/address.ts'
import { INVENTORY, sheetNamed } from '../lib/content.ts'
import { typeset } from '../lib/markdown.ts'

const PARTS = [
  ['commun', 'Commun'],
  ['montrer', 'Montrer'],
  ['se-reperer', 'Se repérer'],
] as const

function State({ entry }: { entry: Entry }) {
  if (sheetNamed(entry.fiche)) return <a href={at(`/${entry.fiche}/`)}>{typeset(entry.nom)}</a>
  return (
    <>
      {typeset(entry.nom)} <span className="mention">({entry.priorite === 'P1' ? 'à venir' : 'plus tard'})</span>
    </>
  )
}

export function Inventory() {
  return PARTS.map(([part, title]) => (
    <section key={part}>
      <h3>{title}</h3>
      <ul className="inventaire bel-bloc" data-pagefind-weight="0.3">
        {INVENTORY.entrees
          .filter((entry) => entry.fiche.startsWith(`${part}/`))
          .map((entry) => (
            <li key={entry.fiche}>
              <b>
                <State entry={entry} />
              </b>{' '}
              <span className="mention">{typeset(entry.supports.map((support) => INVENTORY.supports[support]).join(', '))}</span>
            </li>
          ))}
      </ul>
    </section>
  ))
}
