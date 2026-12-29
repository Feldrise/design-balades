// What the verification runs. A check is a module of `outils/controles/`: adding one never means editing a list.
import type { Checkout } from './supports.ts'

export interface Context {
  /** Complete mode: every suite, the built site, accessibility in a browser. */
  full: boolean
  /** Where the changes start, to know which tests they touch. */
  base?: string
  /** The tests named by the person. */
  tests: string[]
  /** The pages of the site to visit, all of them when empty: `commun/bouton`. */
  pages: string[]
  /** For a check of a Support. */
  checkout?: Checkout
}

export interface Report {
  /** Each one makes the verification fail. */
  errors: string[]
  /** What could not be checked here: the verification does not fail, but it no longer says that all is well. */
  unchecked?: string[]
  /** Shown, never blocking: a weight, what is still to come. */
  notes?: string[]
}

interface Base {
  name: string
  summary: string
  /** Only in the complete mode. */
  fullOnly?: boolean
  /** Runs alone, after the others: it uses the whole machine. */
  heavy?: boolean
}

export type Control =
  | (Base & { of: 'dépôt'; run(context: Context): Report | Promise<Report> })
  | (Base & { of: 'support'; run(context: Context & { checkout: Checkout }): Report | Promise<Report> })
