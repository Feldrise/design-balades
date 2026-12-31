import type { ReactNode } from 'react'
import { at } from '../lib/address.ts'

export const Icon = ({ name }: { name: string }) => <span className="bel-icone" aria-hidden="true" style={{ '--icone': `url(${at(`/assets/icones/${name}.svg`)})` } as React.CSSProperties} />

export const Html = ({ content, className }: { content: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: content }} />

export function Character({ pose, flipped = false, height }: { pose: string; flipped?: boolean; height: number }) {
  return <img className={flipped ? 'bel-retourne' : undefined} src={at(`/assets/personnages/${pose}.svg`)} alt="" style={{ height, width: 'auto' }} />
}

/** The living, large, and the Personnage who looks at it: names in assets/photos and assets/personnages. */
export interface Scene {
  living: string
  pose: string
  /** In px, on a large screen. */
  height: number
  /** A bird cut at the belly: it comes from behind the Colline instead of standing on it. */
  behind?: boolean
}

/** The top of every page: a flat of menthe, closed by a Colline. `aside` or `scene` stands on it, on the right. */
export function PageTop({ title, summary, before, after, scene, aside }: { title: string; summary?: string; before?: ReactNode; after?: ReactNode; scene?: Scene; aside?: ReactNode }) {
  return (
    <div className="bel-haut haut">
      <div className="largeur bel-ouverture">
        <div className="bel-ouverture__texte haut__texte">
          {before}
          <h1 className="bel-titre" data-pagefind-weight="10">
            {title}
          </h1>
          {summary && <p className="chapeau">{summary}</p>}
          {after}
        </div>
        {scene && (
          <div className={`bel-scene haut__scene${scene.behind ? ' haut__scene--derriere' : ''}`} style={{ '--vivant': `${scene.height}px` } as React.CSSProperties}>
            <img className="bel-scene__personnage" src={at(`/assets/personnages/${scene.pose}.svg`)} alt="" />
            <img className="bel-scene__vivant" src={at(`/assets/photos/${scene.living}.webp`)} alt="" />
          </div>
        )}
        {aside && (
          <div className="haut__cote" aria-hidden="true">
            {aside}
          </div>
        )}
      </div>
      <div className="bel-colline" />
    </div>
  )
}
