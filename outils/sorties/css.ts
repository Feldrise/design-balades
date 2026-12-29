import { MENTION, type Output } from '../lib/outputs.ts'
import type { Value } from '../lib/values.ts'

/** Text sizes follow the size chosen in the browser: they are in rem. */
export function css(value: Value): string {
  if (value.type === 'color') return value.hex
  if (value.type === 'fontFamily') return value.families.map((family) => (family.includes(' ') ? `"${family}"` : family)).join(', ')
  if (value.family === 'texte') return `${value.value / 16}rem`
  return `${value.value}${value.unit}`
}

export const output: Output = {
  name: 'CSS',
  files: (values) => [
    {
      path: 'sorties/css/valeurs.css',
      content: `/*
${MENTION.map((line) => ` * ${line}`).join('\n')}
 */

:root {
${values
  .filter((value) => value.family !== 'seuil')
  .map((value) => `  /* ${value.label} */\n  --${value.name}: ${css(value)};`)
  .join('\n')}
}
`,
    },
  ],
}
