'use client'
// The search: Pagefind, an index made when the site is built and read in the browser, without any outside service.
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'

interface Result {
  url: string
  title: string
  excerpt: string
}
interface Pagefind {
  options(options: { baseUrl: string }): Promise<void>
  search(query: string): Promise<{ results: { data(): Promise<{ url: string; meta: { title?: string }; excerpt: string }> }[] }>
}

const MAXIMUM = 8

type State = { kind: 'empty' } | { kind: 'searching' } | { kind: 'done'; count: number; results: Result[] } | { kind: 'unavailable' }

const said = (state: State) => {
  if (state.kind === 'unavailable') return 'La recherche n’existe que sur le site construit.'
  if (state.kind !== 'done') return ''
  if (state.count === 0) return 'Aucune page trouvée. Essayez un mot plus court.'
  return state.count === 1 ? '1 page trouvée.' : `${state.count} pages trouvées.`
}

export function Search({ base, icon }: { base: string; icon: ReactNode }) {
  const id = useId()
  const engine = useRef<Promise<Pagefind | undefined>>(undefined)
  /** The number of the last key pressed: an older search that ends after it says nothing. */
  const latest = useRef(0)
  const box = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [state, setState] = useState<State>({ kind: 'empty' })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const leave = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', leave)
    return () => document.removeEventListener('pointerdown', leave)
  }, [open])

  const load = () => {
    engine.current ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${base}/recherche/pagefind.js`).then(
      async (module: Pagefind) => {
        await module.options({ baseUrl: `${base}/` })
        return module
      },
      () => undefined,
    )
    return engine.current
  }

  const search = async (text: string) => {
    const number = ++latest.current
    setQuery(text)
    setOpen(true)
    if (text.trim() === '') return setState({ kind: 'empty' })
    setState({ kind: 'searching' })
    const pagefind = await load()
    if (number !== latest.current) return
    if (!pagefind) return setState({ kind: 'unavailable' })
    const { results } = await pagefind.search(text)
    const pages = await Promise.all(results.slice(0, MAXIMUM).map((result) => result.data()))
    if (number !== latest.current) return
    setState({ kind: 'done', count: results.length, results: pages.map((page) => ({ url: page.url, title: page.meta.title ?? page.url, excerpt: page.excerpt })) })
  }

  return (
    <search
      ref={box}
      className="recherche"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        void search('')
        setOpen(false)
        input.current?.focus()
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <label htmlFor={id} className="invisible">
        Chercher dans le design system
      </label>
      {icon}
      <input
        ref={input}
        id={id}
        type="search"
        placeholder="Chercher"
        autoComplete="off"
        value={query}
        onFocus={() => {
          void load()
          setOpen(true)
        }}
        onChange={(event) => void search(event.target.value)}
      />
      <p role="status" className="invisible">
        {said(state)}
      </p>
      {open && state.kind !== 'empty' && (
        <div className="recherche__resultats">
          <p aria-hidden={state.kind !== 'searching'}>{state.kind === 'searching' ? 'Recherche en cours…' : said(state)}</p>
          {state.kind === 'done' && state.results.length > 0 && (
            <ul>
              {state.results.map((result) => (
                <li key={result.url}>
                  <a href={result.url}>
                    <b>{result.title}</b>
                    {/* The excerpt comes from the index of our own pages, the words found in <mark>. */}
                    <span dangerouslySetInnerHTML={{ __html: result.excerpt }} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </search>
  )
}
