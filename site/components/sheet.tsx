// A Fiche drawn: its text, and in the place of each directive what it asks for.
import { Fragment, type ReactNode } from 'react'
import { blocks, isDirective, type Sheet } from '../../outils/lib/sheets.ts'
import { at } from '../lib/address.ts'
import { ICONS, MODELS, POSES } from '../lib/content.ts'
import { exampleHtml } from '../lib/example.ts'
import { html, typeset } from '../lib/markdown.ts'
import { Inventory } from './inventory.tsx'
import { Frame } from './model.tsx'
import { Html, Icon } from './ui.tsx'
import { Contrasts, Values } from './values.tsx'

function Poses() {
  return (
    <ul className="poses">
      {POSES.map((pose) => (
        <li key={pose.slug} className="bel-bloc">
          <img src={at(`/assets/personnages/${pose.slug}.svg`)} alt={pose.alt} />
          <b>{pose.nom}</b>{' '}
          <span className="mention">
            {pose.etat === 'croquis' ? 'Croquis' : 'Dessin'}, <code>{pose.slug}</code>
          </span>
        </li>
      ))}
    </ul>
  )
}

const Icons = () => (
  <ul className="icones bel-bloc">
    {ICONS.map((name) => (
      <li key={name}>
        <Icon name={name} />
        <code>{name}</code>
      </li>
    ))}
  </ul>
)

function Model({ slug }: { slug: string }) {
  const model = MODELS.find((candidate) => candidate.slug === slug)
  if (!model) throw new Error(`Modèle introuvable : ${slug}`)
  const address = at(`/${model.path}`)
  return (
    <figure className="modele">
      <div className="modele__cadres">
        <Frame address={address} title={model.titre} width={model.largeur} height={model.hauteur} />
        {model.telephone && <Frame address={address} title={`${model.titre}, sur un téléphone`} width={390} height={model.telephone} />}
      </div>
      <figcaption>
        <a href={address}>Ouvrir le Modèle « {typeset(model.titre)} »</a>
        <span className="mention">{typeset(model.resume)} Personnes et réservations inventées.</span>
      </figcaption>
    </figure>
  )
}

const VERDICTS = { 'a-faire': { label: 'À faire', icon: 'check' }, 'a-eviter': { label: 'À éviter', icon: 'x' } } as const
const isVerdict = (name: string): name is keyof typeof VERDICTS => name in VERDICTS

function Judged({ sheet, name, value, caption }: { sheet: Sheet; name: keyof typeof VERDICTS; value: string; caption: string }) {
  const { label, icon } = VERDICTS[name]
  const wrong = name === 'a-eviter'
  return (
    <figure className={`jugement jugement--${name}`}>
      {/* A wrong example is a picture of a mistake: nobody has to walk through it. */}
      <div className="exemple" inert={wrong} aria-hidden={wrong || undefined}>
        <Html content={exampleHtml(sheet, value)} />
      </div>
      <figcaption>
        <b>
          <Icon name={icon} />
          {label}
        </b>
        <Html content={caption} />
      </figcaption>
    </figure>
  )
}

export function SheetBody({ sheet }: { sheet: Sheet }) {
  const parts: ReactNode[] = []
  let pair: ReactNode[] = []
  const closePair = () => {
    if (pair.length > 0) parts.push(<div className="jugements">{pair}</div>)
    pair = []
  }
  const list = blocks(sheet.body)
  for (let i = 0; i < list.length; i++) {
    const block = list[i]
    if (!block) continue
    if (!isDirective(block)) {
      closePair()
      parts.push(<Html className="texte" content={html(block.text, sheet.path)} />)
      continue
    }
    const { name, value } = block
    if (isVerdict(name)) {
      // Its caption is the paragraph that follows; the rest of the text goes on after the pair.
      const next = list[i + 1]
      const [caption = '', ...rest] = next && !isDirective(next) ? next.text.trim().split(/\n\s*\n/) : []
      if (next && !isDirective(next)) {
        if (rest.length > 0) list[i + 1] = { text: rest.join('\n\n') }
        else i++
      }
      if (name === 'a-faire') closePair()
      pair.push(<Judged key={value} sheet={sheet} name={name} value={value} caption={html(caption, sheet.path)} />)
      continue
    }
    closePair()
    if (name === 'exemple')
      parts.push(
        <div className="exemple exemple--seul">
          <Html content={exampleHtml(sheet, value)} />
        </div>,
      )
    else if (name === 'valeurs') parts.push(<Values family={value} />)
    else if (name === 'contrastes') parts.push(<Contrasts />)
    else if (name === 'poses') parts.push(<Poses />)
    else if (name === 'icones') parts.push(<Icons />)
    else if (name === 'inventaire') parts.push(<Inventory />)
    else if (name === 'modele') parts.push(<Model slug={value} />)
    else throw new Error(`${sheet.path} : le site ne sait pas montrer « ${name} »`)
  }
  closePair()
  return parts.map((part, index) => <Fragment key={index}>{part}</Fragment>)
}
