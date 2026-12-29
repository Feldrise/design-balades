import type { Metadata } from 'next'
import { Shell } from '../components/shell.tsx'
import { Character } from '../components/ui.tsx'
import { at } from '../lib/address.ts'

export const metadata: Metadata = { title: 'Page introuvable' }

export default function NotFound() {
  return (
    <Shell>
      <div className="introuvable">
        <Character pose="loupe" height={160} />
        <h1 className="bel-titre">On a beau chercher, cette page n’est pas là</h1>
        <p>
          Essayez la recherche en haut de la page, ou <a href={at('/')}>revenez à l’accueil</a>.
        </p>
      </div>
    </Shell>
  )
}
