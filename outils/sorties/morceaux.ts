// The Modèles and the examples that share a header or a footer: they are written by hand, except between the marks.
import type { Output } from '../lib/outputs.ts'
import { assembled, usesPieces } from '../lib/pieces.ts'
import { filesIn } from '../lib/repo.ts'

export const output: Output = {
  name: 'Morceaux communs',
  files: () => [...filesIn('modeles'), ...filesIn('exemples')].filter(usesPieces).map((path) => ({ path, content: assembled(path) })),
}
