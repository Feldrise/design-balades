import type { Control } from '../lib/controls.ts'
import { launch } from '../lib/launch.ts'
import { changedFiles } from '../lib/repo.ts'

export const control: Control = {
  name: 'tests-du-support',
  summary: 'les tests du Support passent : touchés ou nommés en mode rapide, tous en complet',
  of: 'support',
  heavy: true,
  async run({ checkout: { support, path }, full, base, tests }) {
    const named = tests.length > 0 ? support.tests.named(tests) : []
    const commands = full ? support.tests.all : [...support.tests.touched(path, changedFiles(path, base)), ...named]
    if (commands.length === 0) return { errors: [], notes: ['aucun test touché ; en nommer avec --tests, ou lancer --complet'] }
    const errors: string[] = []
    const notes: string[] = []
    for (const command of commands) {
      const { code, output } = await launch(command, path)
      if (code === 0) notes.push(command.join(' '))
      else errors.push(`${command.join(' ')}\n${output}`)
    }
    const skipped = support.tests.skipped?.(path, commands)
    if (skipped && full) errors.push(skipped)
    return { errors, notes, unchecked: skipped && !full ? [skipped] : [] }
  },
}
