import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CommandLine } from '../bel.ts'
import { exists, Refusal, ROOT } from '../lib/repo.ts'

export const command: CommandLine = {
  summary: 'ajoute des icônes Lucide à assets/icones : pnpm bel icone <nom>…',
  async run(names) {
    if (names.length === 0) throw new Refusal('Donner le nom d’une icône de lucide.dev : pnpm bel icone map-pin')
    for (const name of names) {
      const source = `node_modules/lucide-static/icons/${name}.svg`
      if (!/^[a-z0-9-]+$/.test(name) || !exists(source)) throw new Refusal(`Lucide n’a pas d’icône « ${name} » : voir lucide.dev.`)
      const svg = readFileSync(join(ROOT, source), 'utf8')
        .replace(/\s*class="[^"]*"/, '')
        .replace(/\s*\n\s*/g, ' ')
        .replace(/ ?> ?</g, '><')
        .replace(' >', '>')
        .trim()
      mkdirSync(join(ROOT, 'assets/icones'), { recursive: true })
      writeFileSync(join(ROOT, `assets/icones/${name}.svg`), `${svg}\n`)
      console.log(`écrit : assets/icones/${name}.svg`)
    }
    return true
  },
}
