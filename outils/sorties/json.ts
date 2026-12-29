// Every value with what is computed from it, the contrasts and the print: what the documentation site shows.
import { THRESHOLDS } from '../lib/contrast.ts'
import { MENTION, type Output } from '../lib/outputs.ts'
import { printed } from '../lib/print.ts'
import { contrasts, type Value } from '../lib/values.ts'

/** One value as written in `sorties/valeurs.json`. */
export interface Shown {
  nom: string
  famille: string
  libelle: string
  valeur?: number | string
  unite?: string
  hex?: string
  cmjn?: [number, number, number, number]
  imprime?: string
  usage?: string
  eviter?: string
  contrastes?: { sur: string; pour: keyof typeof THRESHOLDS; rapport: number; seuil: number }[]
}

async function shown(value: Value, all: ReturnType<typeof contrasts>['pairs']): Promise<Shown> {
  const common = { nom: value.name, famille: value.family, libelle: value.label }
  if (value.type === 'fontFamily') return { ...common, valeur: value.families.join(', ') }
  if (value.type !== 'color') return { ...common, valeur: value.value, unite: value.unit }
  const print = await printed(value.hex)
  return {
    ...common,
    hex: value.hex,
    cmjn: print.cmyk,
    imprime: print.hex,
    usage: value.usage,
    eviter: value.avoid,
    contrastes: all
      .filter((pair) => pair.color === value)
      .map((pair) => ({ sur: pair.background.name, pour: pair.use, rapport: Math.floor(pair.ratio * 100) / 100, seuil: pair.needed })),
  }
}

export const output: Output = {
  name: 'JSON',
  async files(values) {
    const { pairs } = contrasts(values)
    const content = { mention: MENTION, valeurs: await Promise.all(values.map((value) => shown(value, pairs))) }
    // A list of figures stays on one line.
    const text = JSON.stringify(content, null, 2).replace(/\[\s+(\d+),\s+(\d+),\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2, $3, $4]')
    return [{ path: 'sorties/valeurs.json', content: `${text}\n` }]
  },
}
