import type { ReactNode } from 'react'
import { at } from '../lib/address.ts'

export const Icon = ({ name }: { name: string }) => <span className="bel-icone" aria-hidden="true" style={{ '--icone': `url(${at(`/assets/icones/${name}.svg`)})` } as React.CSSProperties} />

export const Html = ({ content, className }: { content: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: content }} />

export function Character({ pose, flipped = false, height }: { pose: string; flipped?: boolean; height: number }) {
  return <img className={flipped ? 'bel-retourne' : undefined} src={at(`/assets/personnages/${pose}.svg`)} alt="" style={{ height, width: 'auto' }} />
}

export interface Row {
  title: string
  summary: string
  /** Nothing leads to what is still to come. */
  address?: string
}

/** A list of pages, one row each, as the programme of the app lists its balades. */
export function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="rangees bel-bloc">
      {rows.map((row) => (
        <li key={row.title}>
          {row.address ? (
            <a href={at(row.address)}>
              <span>
                <b>{row.title}</b>
                <span className="rangees__resume">{row.summary}</span>
              </span>
              <Icon name="chevron-right" />
            </a>
          ) : (
            <span className="rangees__avenir">
              <b>{row.title}</b>
              <span className="rangees__resume">{row.summary}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function PageHead({ title, summary, children }: { title: string; summary: string; children?: ReactNode }) {
  return (
    <div className="tete-de-page">
      <div>
        <h1 className="bel-titre">{title}</h1>
        <p className="chapeau">{summary}</p>
      </div>
      {children && (
        <div className="tete-de-page__personnage" aria-hidden="true">
          {children}
        </div>
      )}
    </div>
  )
}
