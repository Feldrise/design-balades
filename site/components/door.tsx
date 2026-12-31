// A page to open, shown before it is named: a picture, a Colline, then a flat with its title. What a Fiche shows is found in the Fiche.
import type { ReactNode } from 'react'
import { blocks, isDirective, type Sheet } from '../../outils/lib/sheets.ts'
import { at } from '../lib/address.ts'
import { addressOf, ICONS, MODELS, POSES, VALUES } from '../lib/content.ts'
import { exampleHtml } from '../lib/example.ts'
import { typeset } from '../lib/markdown.ts'
import { Frame } from './model.tsx'
import { Html, Icon } from './ui.tsx'

export interface Opening {
  title: string
  summary: string
  address: string
  picture: ReactNode
}

export const Photo = ({ name }: { name: string }) => <img className="porte__photo" src={at(`/assets/photos/${name}.webp`)} alt="" loading="lazy" />

/** Pages of Modèles side by side, their top only. */
export function Pages({ slugs }: { slugs: string[] }) {
  return (
    <div className="porte__pages">
      {slugs.map((slug) => {
        const model = MODELS.find((candidate) => candidate.slug === slug)
        if (!model) throw new Error(`Modèle introuvable : ${slug}`)
        const upright = model.hauteur > model.largeur && model.largeur < 1200
        return (
          <div key={slug} className={upright ? 'porte__feuille' : 'porte__ecran'}>
            <Frame address={at(`/${model.path}`)} title={model.titre} width={model.largeur} height={model.hauteur} />
          </div>
        )
      })}
    </div>
  )
}

export const Poses = () => (
  <div className="porte__poses">
    {POSES.filter(({ slug }) => slug !== 'couche').map(({ slug }) => (
      <img key={slug} src={at(`/assets/personnages/${slug}.svg`)} alt="" />
    ))}
  </div>
)

const Nobody = () => (
  <div className="porte__sans">
    <img src={at('/assets/personnages/loupe.svg')} alt="" />
  </div>
)

const Colours = () => (
  <div className="porte__couleurs">
    {VALUES.filter((value) => value.famille === 'couleur')
      .slice(0, 6)
      .map((value) => (
        <span key={value.nom} style={{ background: value.hex }} />
      ))}
  </div>
)

const Letters = () => (
  <div className="porte__lettres">
    <b>Aa</b>
    <span>Aa</span>
  </div>
)

/** A Fiche of words has nothing to show: a photo of the living opens it. */
const PHOTOS: Record<string, string> = {
  'identite/personnalite': 'cerf-lisiere',
  'identite/registres': 'marguerite',
  'identite/sobriete': 'coccinelle',
  'commun/regles': 'bergeronnette-gayeulles',
  'ecrire/redaction': 'bergeronnette-gayeulles',
}
/** The Fiche in brief has no Modèle of its own, and the whole newsletter is too heavy for a card. */
const PAGES: Record<string, string[]> = { 'montrer/principes': ['affiche-photo-entiere', 'affiche-phrase'], 'se-reperer/newsletter': ['en-tete-newsletter'] }

/** An example is drawn a second time here, small: nothing can point to it, and it leads nowhere. */
const mute = (example: string) => example.replace(/ (?:(?:id|for|name|aria-labelledby|aria-describedby|aria-controls)="[^"]*"|href="#[^"]*")/g, '')

function pictureOf(sheet: Sheet): ReactNode {
  const photo = PHOTOS[sheet.id]
  if (photo) return <Photo name={photo} />
  const pages = PAGES[sheet.id]
  if (pages) return <Pages slugs={pages} />
  for (const block of blocks(sheet.body)) {
    if (!isDirective(block)) continue
    const { name, value } = block
    if (name === 'modele') return <Pages slugs={[value]} />
    if (name === 'exemple' || name === 'a-faire')
      return (
        <div className="porte__essai">
          <Html content={mute(exampleHtml(sheet, value))} />
        </div>
      )
    if (name === 'poses') return <Poses />
    if (name === 'valeurs') return value === 'couleur' ? <Colours /> : <Letters />
    if (name === 'icones') return <div className="porte__icones">{ICONS.slice(0, 15).map((icon) => <Icon key={icon} name={icon} />)}</div>
  }
  return <Nobody />
}

export const openingOf = (sheet: Sheet): Opening => ({ title: typeset(sheet.title), summary: typeset(sheet.summary), address: addressOf(sheet), picture: pictureOf(sheet) })

/** `level` is the one of their titles: under a title of the page, or right under its name. */
export function Doors({ openings, level = 3, layout }: { openings: Opening[]; level?: 2 | 3; layout?: 'larges' | 'deux-grandes' }) {
  const Title = `h${level}` as const
  return (
    <ul className={`portes${layout ? ` portes--${layout}` : ''}`}>
      {openings.map(({ title, summary, address, picture }) => (
        <li key={address} className="porte">
          <div className="porte__image" aria-hidden="true" inert data-pagefind-ignore="">
            {picture}
          </div>
          <Title className="porte__titre">
            <a href={at(address)}>{title}</a>
          </Title>
          <p>{summary}</p>
        </li>
      ))}
    </ul>
  )
}
