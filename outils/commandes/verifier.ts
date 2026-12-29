import { parseArgs } from 'node:util'
import type { CommandLine } from '../bel.ts'
import type { Context, Control, Report } from '../lib/controls.ts'
import { modulesOf, Refusal } from '../lib/repo.ts'
import { recognise } from '../lib/supports.ts'

const HELP = `pnpm verifier [<chemin d’un Support>…] [--complet] [--tests a,b] [--base <ref>] [--controles a,b]

Seule, elle contrôle ce dépôt. Avec le chemin de l’app ou de l’API, elle contrôle aussi ses couleurs et ses
copies, puis lance ses tests.
  --rapide      le mode par défaut : contrôles statiques, et seulement les tests touchés ou nommés
  --complet     toutes les suites, le site construit, l’accessibilité dans un navigateur
  --tests       les tests à lancer en plus : « valeurs » ici, « test/a_test.dart » dans l’app, « pkg/x » dans l’API
  --base        le commit ou la branche d’où partent les changements (défaut : la branche principale)
  --controles   ces contrôles seulement
  --pages       pour le contrôle « site », ces pages seulement : « commun/bouton,montrer/affiche-balade »`

const list = (text: string | undefined) => (text ?? '').split(',').filter(Boolean)

interface Task {
  title: string
  heavy: boolean
  run(): Report | Promise<Report>
}

async function perform(task: Task): Promise<{ fine: boolean; whole: boolean }> {
  const start = performance.now()
  let report: Report
  try {
    report = await task.run()
  } catch (error) {
    if (!(error instanceof Refusal)) throw error
    report = { errors: [error.message] }
  }
  const failed = report.errors.length > 0
  const unchecked = report.unchecked ?? []
  const lines = [`${failed ? '✖' : unchecked.length > 0 ? '⚠' : '✔'} ${task.title} (${((performance.now() - start) / 1000).toFixed(1)} s)`]
  for (const error of report.errors) lines.push(`    ✖ ${error.replaceAll('\n', '\n      ')}`)
  for (const reason of unchecked) lines.push(`    ⚠ ${reason.replaceAll('\n', '\n      ')}`)
  for (const note of report.notes ?? []) lines.push(`    · ${note.replaceAll('\n', '\n      ')}`)
  console.log(lines.join('\n'))
  return { fine: !failed, whole: unchecked.length === 0 }
}

export const command: CommandLine = {
  summary: 'dit si tout est bon, ici et dans les Supports donnés : pnpm verifier --aide',
  async run(args) {
    const { values, positionals } = parseArgs({
      args,
      allowPositionals: true,
      options: {
        complet: { type: 'boolean', default: false },
        rapide: { type: 'boolean', default: false },
        tests: { type: 'string' },
        base: { type: 'string' },
        controles: { type: 'string' },
        pages: { type: 'string' },
        aide: { type: 'boolean', default: false },
      },
    })
    const controls = await modulesOf<Control>('controles', 'control')
    if (values.aide) {
      console.log(`${HELP}\n\nLes contrôles :`)
      for (const control of controls) console.log(`  ${control.name.padEnd(22)}${control.summary}${control.fullOnly ? ' (mode complet)' : ''}`)
      return true
    }
    if (values.complet && values.rapide) throw new Refusal('Choisir --rapide ou --complet.')
    const wanted = list(values.controles)
    const unknown = wanted.filter((name) => !controls.some((control) => control.name === name))
    if (unknown.length > 0) throw new Refusal(`Contrôle inconnu : ${unknown.join(', ')}. Connus : ${controls.map((control) => control.name).join(', ')}.`)

    const checkouts = await Promise.all(positionals.map(recognise))
    const context: Context = { full: values.complet, base: values.base, tests: list(values.tests), pages: list(values.pages) }
    const chosen = controls.filter((control) => (wanted.length > 0 ? wanted.includes(control.name) : context.full || !control.fullOnly))
    const tasks = chosen.flatMap((control): Task[] => {
      const heavy = control.heavy ?? false
      if (control.of === 'dépôt') return [{ title: control.name, heavy, run: () => control.run(context) }]
      return checkouts.map((checkout) => ({ title: `${control.name}, ${checkout.support.label}`, heavy, run: () => control.run({ ...context, checkout }) }))
    })

    console.log(`Mode ${context.full ? 'complet' : 'rapide'}${checkouts.length === 0 ? ', ce dépôt seul' : `, avec ${checkouts.map((checkout) => checkout.support.label).join(' et ')}`}.`)
    const results = await Promise.all(tasks.filter((task) => !task.heavy).map(perform))
    for (const task of tasks.filter((candidate) => candidate.heavy)) results.push(await perform(task))
    const failures = results.filter(({ fine }) => !fine).length
    const partial = results.filter(({ whole }) => !whole).length
    const fine = partial === 0 ? 'Tout est bon.' : `Rien n’échoue, mais ${partial} contrôle${partial > 1 ? 's sont incomplets' : ' est incomplet'} : voir ⚠.`
    console.log(failures === 0 ? `\n${fine}` : `\n${failures} contrôle${failures > 1 ? 's' : ''} en échec sur ${results.length}.`)
    return failures === 0
  },
}
