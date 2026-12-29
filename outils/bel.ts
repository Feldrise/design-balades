// The commands of the design system: `pnpm bel <commande>` runs the module `outils/commandes/<commande>.ts`. The usual ones
// also have their script: `pnpm generer`, `copier`, `comparer`, `verifier`, `site`.
import { exists, filesIn, Refusal } from './lib/repo.ts'

export interface CommandLine {
  /** One line for the list of commands. */
  summary: string
  /** Returns whether all went well. */
  run(args: string[]): Promise<boolean>
}

const [name = '', ...args] = process.argv.slice(2)
const file = `outils/commandes/${name}.ts`
const load = async (path: string) => ((await import(`../${path}`)) as { command: CommandLine }).command

if (!/^[a-z-]+$/.test(name) || !exists(file)) {
  if (name) console.error(`Commande inconnue : ${name}\n`)
  console.log('pnpm bel <commande>')
  for (const path of filesIn('outils/commandes')) console.log(`  ${path.slice('outils/commandes/'.length, -'.ts'.length).padEnd(12)}${(await load(path)).summary}`)
  process.exitCode = name ? 1 : 0
} else {
  try {
    if (!(await (await load(file)).run(args))) process.exitCode = 1
  } catch (error) {
    if (!(error instanceof Refusal)) throw error
    console.error(error.message)
    process.exitCode = 1
  }
}
