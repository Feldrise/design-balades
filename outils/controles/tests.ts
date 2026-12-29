import { basename } from 'node:path'
import type { Control } from '../lib/controls.ts'
import { launch } from '../lib/launch.ts'
import { changedFiles, filesIn, read, Refusal, ROOT } from '../lib/repo.ts'

/** A test says on its first line which files it is about: « // Couvre : valeurs/ outils/lib/ ». */
function covered(test: string): string[] {
  const line = read(test).split('\n')[0] ?? ''
  const [, list] = /^\/\/ Couvre : (.+)$/.exec(line) ?? []
  if (!list) throw new Refusal(`${test} : sa première ligne dit ce qu’il couvre, « // Couvre : fiches/ outils/lib/ ».`)
  return list.split(/\s+/)
}

const nameOf = (test: string) => basename(test, '.test.ts')

export const control: Control = {
  name: 'tests',
  summary: 'les tests de ce dépôt passent : touchés ou nommés en mode rapide, tous en complet',
  of: 'dépôt',
  heavy: true,
  async run({ full, base, tests }) {
    const all = filesIn('tests').filter((path) => path.endsWith('.test.ts'))
    const changed = full ? [] : changedFiles(ROOT, base)
    const chosen = all.filter((test) => {
      const places = covered(test)
      return full || tests.includes(nameOf(test)) || tests.includes(test) || changed.some((file) => file === test || file === 'tests/aide.ts' || places.some((place) => file.startsWith(place)))
    })
    if (chosen.length === 0) return { errors: [], notes: ['aucun test touché ; en nommer avec --tests, ou lancer --complet'] }
    const { code, output } = await launch([process.execPath, '--test', '--test-concurrency=6', '--test-reporter=spec', ...chosen], ROOT)
    const names = chosen.map(nameOf).join(', ')
    return { errors: code === 0 ? [] : [`${names}\n${output}`], notes: code === 0 ? [names] : [] }
  },
}
