import type { Control } from '../lib/controls.ts'
import { readValues } from '../lib/values.ts'

export const control: Control = {
  name: 'poids',
  summary: 'ce que pèsent l’app, ses photos et les e-mails, comparé aux seuils ; affiché, sans bloquer',
  of: 'support',
  run({ checkout: { support, path } }) {
    const limits = new Map(readValues().values.flatMap((value) => (value.type === 'number' && value.unit === 'Ko' ? [[value.key, value.value]] : [])) as [string, number][])
    const weighed = (support.weights?.(path) ?? []).sort((a, b) => b.bytes - a.bytes)
    const notes = weighed.map(({ label, bytes, limit }) => {
      const kilobytes = Math.round(bytes / 1000)
      const most = limits.get(limit) ?? 0
      return { over: kilobytes > most, text: `${label} : ${kilobytes} Ko, seuil ${most} Ko${kilobytes > most ? ', dépassé' : ''}` }
    })
    // What is over the limit first, then the heaviest.
    const over = notes.filter((note) => note.over)
    const shown = [...over, ...notes.filter((note) => !note.over).slice(0, 3)]
    const rest = notes.length - shown.length
    const missing = support.unweighed?.(path)
    return { errors: [], notes: [...shown.map((note) => note.text), ...(rest > 0 ? [`et ${rest} autres sous leur seuil`] : []), ...(missing ? [missing] : [])] }
  },
}
