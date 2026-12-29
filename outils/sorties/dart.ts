import { camel } from '../lib/names.ts'
import { MENTION, type Output } from '../lib/outputs.ts'
import type { Value } from '../lib/values.ts'

function constant(value: Value): string {
  const name = camel(value.name)
  if (value.type === 'color') return `${name} = Color(0xFF${value.hex.slice(1)})`
  if (value.type === 'fontFamily') return `${name} = '${value.families[0]}'`
  if (value.type === 'duration') return `${name} = Duration(milliseconds: ${value.value})`
  return `double ${name} = ${value.value}`
}

const doc = (value: Value) => (value.type === 'color' ? `${value.label}. ${value.usage}` : `${value.label}.`)

export const output: Output = {
  name: 'Dart',
  files: (values) => [
    {
      path: 'sorties/dart/valeurs.dart',
      content: `// GENERATED CODE - DO NOT MODIFY BY HAND
${MENTION.map((line) => `// ${line}`).join('\n')}

import 'dart:ui' show Color;

/// Les valeurs du design system. Un nom vaut partout : \`Valeurs.couleurVert\` est \`--couleur-vert\` en CSS et
/// \`valeurs.CouleurVert\` en Go.
abstract final class Valeurs {
${values
  .filter((value) => value.family !== 'seuil')
  .map((value) => `  /// ${doc(value)}\n  static const ${constant(value)};`)
  .join('\n\n')}
}
`,
    },
  ],
}
