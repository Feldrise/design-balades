import type { Metadata } from 'next'
import { Shell } from '../components/shell.tsx'
import { PageTop } from '../components/ui.tsx'
import { at } from '../lib/address.ts'

export const metadata: Metadata = { title: 'Page introuvable' }

export default function NotFound() {
  return (
    <Shell>
      <PageTop
        title="On a beau chercher, cette page n’est pas là"
        scene={{ living: 'bergeronnette', pose: 'loupe', height: 260 }}
        after={
          <p>
            Essayez la recherche en haut de la page, ou <a href={at('/')}>revenez à l’accueil</a>.
          </p>
        }
      />
    </Shell>
  )
}
