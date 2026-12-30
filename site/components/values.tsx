import { ratioText, THRESHOLDS } from '../../outils/lib/contrast.ts'
import type { Shown } from '../../outils/sorties/json.ts'
import { VALUES, valueNamed } from '../lib/content.ts'
import { typeset } from '../lib/markdown.ts'

const USES: Record<keyof typeof THRESHOLDS, string> = {
  courant: 'Texte courant',
  grand: 'Grand texte seulement',
  pratique: 'Date, lieu, prix',
  'pratique-grand': 'Date, lieu, prix, en grand',
  graphique: 'Contour, icône',
}

function Swatch({ value }: { value: Shown }) {
  const [c, m, y, k] = value.cmjn ?? []
  return (
    <li className="couleur bel-bloc">
      <div className="couleur__echantillons">
        <span style={{ background: value.hex }}>
          <span>Écran</span>
        </span>{' '}
        <span style={{ background: value.imprime }}>
          <span>Imprimé</span>
        </span>
      </div>
      <h3 id={value.nom}>{typeset(value.libelle)}</h3>
      <p className="couleur__codes">
        <code>{value.hex}</code>{' '}
        <span>
          CMJN {c} {m} {y} {k}
        </span>{' '}
        <code>{value.nom}</code>
      </p>
      <p>
        <b>Pour</b> : {typeset(value.usage ?? '')}
      </p>
      <p>
        <b>Éviter</b> : {typeset(value.eviter ?? '')}
      </p>
    </li>
  )
}

const written = (value: Shown) => (value.unite === 'Ko' && Number(value.valeur) >= 1000 ? `${String(Number(value.valeur) / 1000).replace('.', ',')}\u00a0Mo` : `${value.valeur}\u00a0${value.unite}`)

/** The value itself, drawn: a space as wide as it is, a text at its size. */
function Drawn({ value }: { value: Shown }) {
  if (value.famille === 'espace') return <span className="mesure__espace" style={{ width: Number(value.valeur) }} />
  if (value.famille === 'texte') return <span style={{ fontSize: `var(--${value.nom})`, lineHeight: 1.2 }}>La mésange</span>
  if (value.famille === 'coin') return <span className="mesure__coin" style={{ borderTopLeftRadius: `var(--${value.nom})` }} />
  if (value.famille === 'police') return <span style={{ fontFamily: `var(--${value.nom})`, fontWeight: 700, fontSize: 'var(--texte-26)', lineHeight: 1.2 }}>Qui vit ici ?</span>
  return null
}

function Measures({ family }: { family: string }) {
  const values = VALUES.filter((value) => value.famille === family)
  return (
    <ul className="mesures bel-bloc">
      {values.map((value) => (
        <li key={value.nom}>
          <span className="mesures__valeur">{family === 'police' ? String(value.valeur).split(',')[0] : written(value)}</span>{' '}
          <span className="mesures__role">
            {typeset(value.libelle)}{' '}
            {family !== 'seuil' && <code>{value.nom}</code>}
          </span>
          {['espace', 'texte', 'coin', 'police'].includes(family) && (
            <span className="mesures__dessin" aria-hidden="true">
              <Drawn value={value} />
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function Values({ family }: { family: string }) {
  if (family !== 'couleur') return <Measures family={family} />
  return (
    <ul className="couleurs" data-pagefind-weight="0.3">
      {VALUES.filter((value) => value.famille === 'couleur').map((value) => (
        <Swatch key={value.nom} value={value} />
      ))}
    </ul>
  )
}

export function Contrasts() {
  // Background by background: the question is what can be written on it.
  const place = (name: string) => VALUES.findIndex((value) => value.nom === name)
  const pairs = VALUES.flatMap((value) => (value.contrastes ?? []).map((pair) => ({ value, pair, background: valueNamed(pair.sur) }))).sort((a, b) => place(a.pair.sur) - place(b.pair.sur))
  return (
    <ul className="contrastes" data-pagefind-weight="0.3">
      {pairs.map(({ value, pair, background }) => (
        <li key={`${value.nom} ${pair.sur}`}>
          <span className="contrastes__essai" aria-hidden="true" style={{ color: value.hex, background: background?.hex }}>
            Aa
          </span>
          <span>
            <b>
              {value.libelle.split(',')[0]} sur {background?.libelle.split(',')[0]?.toLowerCase()}
            </b>{' '}
            <span>
              {ratioText(pair.rapport)}:1, il en faut {String(pair.seuil).replace('.', ',')}
            </span>{' '}
            <span>{USES[pair.pour]}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
