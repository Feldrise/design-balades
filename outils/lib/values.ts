// The only reader of `valeurs/balade.tokens.json` (DTCG): a flat list of values, each with the one name it keeps in every
// language, and what is wrong with it.
import { contrast, ratioText, THRESHOLDS, type Use } from './contrast.ts'
import { read } from './repo.ts'

export const SOURCE = 'valeurs/balade.tokens.json'
const EXTENSION = 'com.baladeecologique'

export interface Pair {
  on: string
  use: Use
}

interface Common {
  /** The family and the key, as in `couleur-texte-second`. */
  name: string
  family: string
  key: string
  /** What a person reads: « Vert », « Entre deux cartes ». */
  label: string
}
export interface Color extends Common {
  type: 'color'
  hex: string
  usage: string
  avoid: string
  pairs: Pair[]
}
export interface Measure extends Common {
  type: 'dimension' | 'duration' | 'number'
  value: number
  unit: string
}
export interface Font extends Common {
  type: 'fontFamily'
  families: string[]
}
export type Value = Color | Measure | Font

interface Token {
  $type?: string
  $value: unknown
  $description?: string
  $extensions?: Record<string, { usage?: string; eviter?: string; contraste?: { sur: string; pour: string }[]; unite?: string }>
}

/** The values and the errors of the source. The values of a source with errors are only fit to be shown. */
export function readValues(): { values: Value[]; errors: string[] } {
  const errors: string[] = []
  const values: Value[] = []
  const source = JSON.parse(read(SOURCE)) as Record<string, Record<string, Token | string>>
  for (const [family, group] of Object.entries(source)) {
    if (family.startsWith('$')) continue
    for (const [key, token] of Object.entries(group)) {
      if (key.startsWith('$') || typeof token === 'string') continue
      const common = { name: `${family}-${key}`, family, key, label: token.$description ?? '' }
      const extension = token.$extensions?.[EXTENSION] ?? {}
      const type = token.$type ?? group.$type
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(common.name)) errors.push(`${common.name} : un nom s’écrit en minuscules sans accent, avec des tirets.`)
      if (!common.label) errors.push(`${common.name} : il manque sa « $description ».`)
      if (type === 'color') {
        const hex = String(token.$value).toUpperCase()
        if (!/^#[0-9A-F]{6}$/.test(hex)) {
          errors.push(`${common.name} : « ${token.$value} » n’est pas une couleur du type #0B6D14.`)
          continue
        }
        if (!extension.usage || !extension.eviter || !extension.contraste)
          errors.push(`${common.name} : une couleur dit son « usage », ce qu’il faut « eviter » et ses paires de « contraste » (une liste vide si elle n’écrit rien).`)
        values.push({
          ...common,
          type,
          hex,
          usage: extension.usage ?? '',
          avoid: extension.eviter ?? '',
          pairs: (extension.contraste ?? []).map((pair) => ({ on: pair.sur, use: pair.pour as Use })),
        })
      } else if (type === 'dimension' || type === 'duration') {
        const { value, unit } = token.$value as { value: number; unit: string }
        if (typeof value !== 'number' || unit !== (type === 'duration' ? 'ms' : 'px')) errors.push(`${common.name} : une dimension est en px, une durée en ms.`)
        values.push({ ...common, type, value, unit })
      } else if (type === 'number') values.push({ ...common, type, value: token.$value as number, unit: extension.unite ?? '' })
      else if (type === 'fontFamily') values.push({ ...common, type, families: token.$value as string[] })
      else errors.push(`${common.name} : type « ${type} » inconnu.`)
    }
  }
  return { values, errors: [...errors, ...contrasts(values).errors] }
}

export const isColor = (value: Value): value is Color => value.type === 'color'

export interface MeasuredPair extends Pair {
  color: Color
  background: Color
  ratio: number
  needed: number
  holds: boolean
}

/** Every declared pair, measured. */
export function contrasts(values: Value[]): { pairs: MeasuredPair[]; errors: string[] } {
  const colors = new Map(values.filter(isColor).map((color) => [color.key, color]))
  const pairs: MeasuredPair[] = []
  const errors: string[] = []
  for (const color of colors.values())
    for (const pair of color.pairs) {
      const background = colors.get(pair.on)
      const needed: number | undefined = THRESHOLDS[pair.use]
      if (!background || needed === undefined) {
        errors.push(`${color.name} : paire « sur ${pair.on}, pour ${pair.use} » inconnue.`)
        continue
      }
      const ratio = contrast(color.hex, background.hex)
      pairs.push({ ...pair, color, background, ratio, needed, holds: ratio >= needed })
      if (ratio < needed)
        errors.push(`${color.name} (${color.hex}) sur ${background.name} (${background.hex}) : contraste de ${ratioText(ratio)}, il en faut ${String(needed).replace('.', ',')} (${pair.use}).`)
    }
  return { pairs, errors }
}
