import { Doors, type Opening, openingOf, Pages, Photo, Poses } from '../components/door.tsx'
import { Shell } from '../components/shell.tsx'
import { PageTop } from '../components/ui.tsx'
import { at } from '../lib/address.ts'
import { sheetsOf } from '../lib/content.ts'

const NEEDS: Opening[] = [
  { title: 'Je prépare une affiche ou une publication', summary: 'Cinq mises en page, à choisir selon la photo qu’on a.', address: '/montrer/', picture: <Pages slugs={['affiche-balade', 'affiche-phrase', 'affiche-grand-regard']} /> },
  { title: 'Je regarde un écran ou un e-mail', summary: 'L’app, la newsletter, le bon cadeau, la vitrine.', address: '/se-reperer/', picture: <Pages slugs={['accueil']} /> },
  { title: 'J’écris un article, un message, un bouton', summary: 'Les mots, le ton, les noms d’espèces.', address: '/ecrire/', picture: <Photo name="bergeronnette-gayeulles" /> },
  { title: 'Je cherche le logo, un dessin ou une couleur', summary: 'Les fichiers, et ce qui est réservé.', address: '/telecharger/', picture: <Poses /> },
  { title: 'Je suis partenaire', summary: 'Où ira mon logo, et comment parler de vous.', address: '/identite/guide-et-partenaire/', picture: <Photo name="guide-vera" /> },
]

export default function Home() {
  return (
    <Shell>
      <PageTop
        title="Ce qui nous fait reconnaître, même sans le logo"
        summary="De l’app à l’affiche, voici à quoi ressemble Balade EcoLogique, et comment en faire autant."
        scene={{ living: 'rouge-gorge', pose: 'dos', height: 380, behind: true }}
        after={
          <p>
            <a className="bel-bouton bel-bouton--vert" href={at('/identite/personnalite/')}>
              Découvrir l’identité
            </a>
          </p>
        }
      />
      <div className="largeur">
        <section className="partie">
          <h2 className="bel-titre">Que préparez-vous ?</h2>
          <Doors openings={NEEDS} layout="deux-grandes" />
        </section>
        <section className="partie">
          <h2 className="bel-titre">Commencer par l’essentiel</h2>
          <Doors openings={sheetsOf('identite').slice(0, 4).map(openingOf)} />
        </section>
      </div>
    </Shell>
  )
}
