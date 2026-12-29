import type { ReactNode } from 'react'
import { at } from '../lib/address.ts'
import { PAGES } from '../lib/content.ts'
import { Search } from './search.tsx'
import { Icon } from './ui.tsx'

function Links({ current }: { current?: string }) {
  return (
    <ul>
      {PAGES.map(({ address, title, parts }) => {
        const here = current !== undefined && (address === `/${current}/` || parts.includes(current))
        return (
          <li key={address}>
            <a href={at(address)} aria-current={here ? 'true' : undefined}>
              {title}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

/** The frame of every page. `current` is the folder of the page, to mark its section. */
export function Shell({ current, children }: { current?: string; children: ReactNode }) {
  return (
    <>
      <a className="evitement" href="#contenu">
        Aller au contenu
      </a>
      <header className="entete">
        <div className="largeur entete__ligne">
          <a className="entete__logo" href={at('/')}>
            <img src={at('/assets/logo/logo.webp')} alt="Balade EcoLogique, accueil du design system" width="150" height="44" />
          </a>
          <Search base={at('')} icon={<Icon name="search" />} />
          <details className="entete__menu">
            <summary>
              <Icon name="menu" />
              Menu
            </summary>
            <nav aria-label="Menu">
              <Links current={current} />
            </nav>
          </details>
        </div>
        <nav className="largeur entete__nav" aria-label="Principal">
          <Links current={current} />
        </nav>
      </header>
      <main id="contenu" className="largeur" tabIndex={-1} data-pagefind-body="">
        {children}
      </main>
      <footer className="pied">
        <div className="largeur pied__colonnes">
          <div>
            <p className="bel-titre">Le design system de Balade EcoLogique</p>
            <p>Un collectif de guides nature, à Rennes et en Brocéliande.</p>
          </div>
          <ul>
            <li>
              <a href="https://balades.baladeecologique.com">Voir les balades</a>
            </li>
            <li>
              <a href="https://github.com/Feldrise/design-balades/issues">Donner un avis</a>
            </li>
            <li>
              <a href={at('/telecharger/#reserve')}>Ce qui est réservé</a>
            </li>
          </ul>
        </div>
      </footer>
    </>
  )
}
