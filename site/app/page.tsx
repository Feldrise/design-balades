import { Shell } from '../components/shell.tsx'
import { type Row, Rows } from '../components/ui.tsx'
import { at } from '../lib/address.ts'
import { addressOf, sheetsOf } from '../lib/content.ts'
import { typeset } from '../lib/markdown.ts'

const NEEDS: Row[] = [
  { title: 'Je prépare une affiche ou une publication', summary: 'Le Registre Montrer', address: '/montrer/' },
  { title: 'Je regarde un écran ou un e-mail', summary: 'Le Registre Se repérer', address: '/se-reperer/' },
  { title: 'J’écris un article, un message, un bouton', summary: 'Les mots, le ton, les noms d’espèces', address: '/ecrire/' },
  { title: 'Je cherche le logo, un dessin ou une couleur', summary: 'Les fichiers, et ce qui est réservé', address: '/telecharger/' },
  { title: 'Je suis partenaire', summary: 'Où ira mon logo, et comment parler de vous', address: '/identite/guide-et-partenaire/' },
]

export default function Home() {
  return (
    <Shell>
      <div className="accueil">
        <div className="accueil__texte">
          <h1 className="bel-titre">Ce qui nous fait reconnaître, même sans le logo</h1>
          <p className="chapeau">De l’app à l’affiche, voici à quoi ressemble Balade EcoLogique, et comment en faire autant.</p>
          <p>
            <a className="bel-bouton" href={at('/identite/personnalite/')}>
              Découvrir l’identité
            </a>
          </p>
        </div>
        <div className="bel-scene accueil__scene">
          <img className="bel-scene__personnage" src={at('/assets/personnages/dos.svg')} alt="" />
          <img className="bel-scene__vivant" src={at('/assets/photos/cerf.webp')} alt="" width="711" height="707" />
        </div>
      </div>
      <section className="partie">
        <h2 className="bel-titre">Commencer par l’essentiel</h2>
        <Rows rows={sheetsOf('identite').slice(0, 4).map((sheet) => ({ title: typeset(sheet.title), summary: typeset(sheet.summary), address: addressOf(sheet) }))} />
      </section>
      <section className="partie">
        <h2 className="bel-titre">Aller droit au but</h2>
        <Rows rows={NEEDS} />
      </section>
    </Shell>
  )
}
