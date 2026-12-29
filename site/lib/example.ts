import { read } from '../../outils/lib/repo.ts'
import { examplePath, type Sheet } from '../../outils/lib/sheets.ts'
import { at } from './address.ts'

/** The HTML of an example, its files found from the page that shows it. */
export const exampleHtml = (sheet: Sheet, name: string) =>
  read(examplePath(sheet, name)).replace(/(?:\.\.\/)+(assets|composants|sorties)\//g, (_, folder: string) => `${at(`/${folder}`)}/`)
