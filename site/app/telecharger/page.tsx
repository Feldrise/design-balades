import type { Metadata } from 'next'
import { read, filesIn } from '../../../outils/lib/repo.ts'
import { Shell } from '../../components/shell.tsx'
import { Html, Icon, PageTop } from '../../components/ui.tsx'
import { at } from '../../lib/address.ts'
import { POSES, sizeOf } from '../../lib/content.ts'
import { html } from '../../lib/markdown.ts'

export const metadata: Metadata = { title: 'Télécharger', description: 'Le logo, les dessins, les couleurs et les polices de Balade EcoLogique, et ce qui est réservé.' }

function Download({ address, label, size }: { address: string; label: string; size?: string }) {
  return (
    <a className="telecharge" href={at(address)} download>
      <Icon name="download" />
      <span>
        {label}
        {size && <span className="mention"> ({size})</span>}
      </span>
    </a>
  )
}

const FONTS: Record<string, string> = { 'ZillaSlab-Bold': 'Zilla Slab gras, pour les titres', 'Lato-Regular': 'Lato', 'Lato-Bold': 'Lato gras', 'Lato-Black': 'Lato très gras, pour les boutons' }

export default function Downloads() {
  return (
    <Shell current="telecharger">
      <PageTop title="Télécharger" summary="Les fichiers à jour, pour ne pas les recopier d’une capture d’écran. Lire d’abord ce qui est réservé." scene={{ living: 'cerf', pose: 'dos', height: 260 }} />
      <div className="largeur">
      <section className="partie">
        <h2 className="bel-titre">Le logo</h2>
        <ul className="fichiers fichiers--logo">
          <li className="bel-bloc">
            <img src={at('/assets/logo/logo.webp')} alt="Le logo en longueur" width="273" height="80" />
            <Download address="/assets/logo/logo.png" label="Logo en longueur, PNG transparent" size={sizeOf('assets/logo/logo.png')} />
          </li>
          <li className="bel-bloc">
            <img src={at('/assets/logo/pastille.png')} alt="La pastille du logo" width="115" height="80" />
            <Download address="/assets/logo/pastille.png" label="Pastille, PNG transparent" size={sizeOf('assets/logo/pastille.png')} />
          </li>
        </ul>
      </section>
      <section className="partie">
        <h2 className="bel-titre">Les Personnages</h2>
        <ul className="fichiers">
          {POSES.map((pose) => (
            <li key={pose.slug} className="bel-bloc">
              <div className="fichiers__image">
                <img src={at(`/assets/personnages/${pose.slug}.svg`)} alt={pose.alt} />
              </div>
              <b>
                {pose.nom}
                {pose.etat === 'croquis' && <span className="mention"> (Croquis provisoire)</span>}
              </b>
              <Download address={`/telecharger/personnages/${pose.slug}.png`} label={`${pose.nom}, PNG transparent`} />
              <Download address={`/assets/personnages/${pose.slug}.svg`} label={`${pose.nom}, SVG`} />
            </li>
          ))}
        </ul>
      </section>
      <section className="partie">
        <h2 className="bel-titre">Les couleurs et les polices</h2>
        <div className="bel-bloc telecharges">
          <Download address="/telecharger/couleurs-balade-ecologique.txt" label="Les couleurs, écran et impression, en texte" />
          <Download address="/sorties/css/valeurs.css" label="Toutes les valeurs, en CSS" size={sizeOf('sorties/css/valeurs.css')} />
          {filesIn('assets/polices')
            .filter((path) => path.endsWith('.ttf'))
            .map((path) => (
              <Download key={path} address={`/${path}`} label={FONTS[path.slice('assets/polices/'.length, -'.ttf'.length)] ?? path} size={sizeOf(path)} />
            ))}
          <Download address="/assets/polices/OFL-ZillaSlab.txt" label="Licence libre de Zilla Slab" />
          <Download address="/assets/polices/OFL-Lato.txt" label="Licence libre de Lato" />
        </div>
      </section>
      <section className="partie">
        <h2 className="bel-titre">La newsletter</h2>
        <div className="bel-bloc telecharges">
          <Download address="/telecharger/newsletter-mailpoet.json" label="Le modèle à importer dans MailPoet" size={sizeOf('sorties/mailpoet/newsletter.json')} />
        </div>
      </section>
      <section className="partie" id="reserve">
        <h2 className="bel-titre">Ce qui est réservé</h2>
        <Html className="texte bel-bloc" content={html(read('MARQUES.md').replace(/^# .+\n/, ''), 'MARQUES.md')} />
      </section>
      </div>
    </Shell>
  )
}
