import type { CommandLine } from '../bel.ts'
import { Refusal } from '../lib/repo.ts'
import { serve } from '../lib/server.ts'
import { build, develop, OUT } from '../lib/site.ts'

export const command: CommandLine = {
  summary: 'le site de documentation : pnpm site [construire | servir]',
  async run([action = '', port = '4330']) {
    if (action === '') return develop(port)
    if (action !== 'construire' && action !== 'servir') throw new Refusal('pnpm site, pnpm site construire, ou pnpm site servir')
    await build()
    console.log(`Construit dans ${OUT}`)
    if (action === 'construire') return true
    const { origin } = await serve(OUT, Number(port))
    console.log(`Servi sur ${origin}${process.env.BEL_CHEMIN ?? ''}/`)
    return new Promise(() => {})
  },
}
