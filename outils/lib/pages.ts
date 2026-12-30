// What is wrong in a page or a style sheet written by hand: a file that is not there, another site, a colour of its
// own, a value that does not exist.
import { dirname, join, normalize } from 'node:path'
import { colorsWritten } from './colors.ts'
import { exists, read } from './repo.ts'
import { readValues } from './values.ts'

/** The names of our values that a line calls and that do not exist, or no longer: a browser would only show nothing. */
function unknownNames(line: string, names: ReadonlySet<string>, families: ReadonlySet<string>): string[] {
  const called = [...line.matchAll(/var\(\s*--([a-z]+)(-[a-z0-9-]+)/g)].filter(([, family = '']) => families.has(family)).map(([, family, rest]) => `${family}${rest}`)
  return called.filter((name) => !names.has(name))
}

/** Addresses in `src`, `href`, `srcset` and `url()`, fragments and data left aside. */
function addresses(content: string): string[] {
  const attributes = [...content.matchAll(/\s(?:src|href|poster|data)="([^"]*)"/g)].map((match) => match[1] ?? '')
  const sets = [...content.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((match) => (match[1] ?? '').split(',').map((item) => item.trim().split(/\s+/)[0] ?? ''))
  const urls = [...content.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((match) => match[1] ?? '')
  return [...attributes, ...sets, ...urls].filter((address) => address && !/^(#|data:|mailto:|tel:)/.test(address))
}

export function faultsOf(path: string, { mayLink = false } = {}): string[] {
  // A comment may show an address: only its line breaks count.
  const content = read(path).replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ''))
  const errors: string[] = []
  for (const address of new Set(addresses(content))) {
    if (/^(https?:)?\/\//.test(address)) {
      // A link leads elsewhere; anything loaded from elsewhere is a tracker or a slow page.
      if (!mayLink || !content.includes(`<a href="${address}"`)) errors.push(`${path} : adresse extérieure, ${address}`)
    } else if (!exists(normalize(join(dirname(path), address.split(/[?#]/)[0] ?? '')))) errors.push(`${path} : fichier absent, ${address}`)
  }
  const { values } = readValues()
  const [names, families] = [new Set(values.map((value) => value.name)), new Set(values.map((value) => value.family))]
  content.split('\n').forEach((line, index) => {
    for (const name of unknownNames(line, names, families)) errors.push(`${path}:${index + 1} : valeur inconnue, --${name}`)
    for (const color of colorsWritten(line)) errors.push(`${path}:${index + 1} : couleur hors du design system, ${color}`)
  })
  return errors
}
