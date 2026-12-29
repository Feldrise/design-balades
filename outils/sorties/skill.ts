// The parts of the skill that say again what the Fiches and the inventory say: the way from a Support to its Fiches, and the
// rules. The rest of the skill is written by hand.
import type { GeneratedFile, Output } from '../lib/outputs.ts'
import { read, Refusal } from '../lib/repo.ts'
import { type Entry, readInventory, readSheets, type Rule, RULES, rulesIn, type Sheet } from '../lib/sheets.ts'

const FOLDER = 'skills/design-balades'
export const SKILL = `${FOLDER}/SKILL.md`
const REVIEW = `${FOLDER}/relecteur.md`

/** Replaces what stands between `<!-- name:debut … -->` and `<!-- name:fin -->`. */
function filled(path: string, name: string, content: string, text = read(path)): string {
  const between = new RegExp(`(<!-- ${name}:debut[^\\n]*-->\\n)[\\s\\S]*?(<!-- ${name}:fin -->)`)
  if (!between.test(text)) throw new Refusal(`${path} : il manque les repères « ${name}:debut » et « ${name}:fin ».`)
  return text.replace(between, (_, start: string, end: string) => `${start}${content}\n${end}`)
}

const families = (rules: Rule[]) => [...new Set(rules.map((rule) => rule.family))].map((family) => ({ family, rules: rules.filter((rule) => rule.family === family) }))

const blocking = (rules: Rule[]) =>
  ['', '## Bloquant', ...families(rules.filter((rule) => rule.level === 'Bloquant')).flatMap(({ family, rules }) => ['', `### ${family}`, '', ...rules.map((rule) => `- ${rule.text}`)]), ''].join('\n')

/** The links of a rule are written from the folder of its Fiche. */
const unlinked = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

/** Each rule on one line: what the reviewer does to judge it, or the rule itself when it says no more. */
function checklist(rules: Rule[]): string {
  const line = (rule: Rule) => {
    const check = /_Vérifier : (.+)_$/.exec(rule.text)?.[1]
    return `- [ ] ${check ? `**${rule.name}** ${check.charAt(0).toUpperCase()}${check.slice(1)}` : unlinked(rule.text)}`
  }
  const level = (name: Rule['level'], title: string) => ['', `**${title}**`, '', ...rules.filter((rule) => rule.level === name).map(line)]
  return [...level('Bloquant', 'Bloquant : un seul écart suffit pour « à corriger »'), ...level('Conseil', 'Conseil : un écart se signale, sauf si sa raison est écrite'), ''].join('\n')
}

function supportPage(name: string, label: string, sheets: Sheet[], entries: Entry[]): GeneratedFile {
  const line = (sheet: Sheet) => `- [${sheet.title}](../../../${sheet.path}) : ${sheet.summary}`
  const used = entries.filter((entry) => entry.supports.includes(name))
  const own = sheets.filter((sheet) => used.some((entry) => entry.fiche === sheet.id))
  const texts = sheets.filter((sheet) => sheet.kind === 'texte' && sheet.part !== 'montrer' && sheet.part !== 'se-reperer')
  const register = sheets.filter((sheet) => sheet.kind === 'texte' && (sheet.part === 'montrer' || sheet.part === 'se-reperer'))
  return {
    path: `${FOLDER}/supports/${name}.md`,
    content: `<!-- Généré par « pnpm generer » depuis fiches/ : ne pas modifier. -->

# ${label}

## Ce dont ce Support se sert

${own.map(line).join('\n')}

## Son Registre

Une affiche, une publication ou un panneau suivent Montrer. Un écran, un e-mail ou la vitrine suivent Se repérer. La newsletter et le bon cadeau ont les deux.

${register.map(line).join('\n')}

## Pour tous, au besoin

${texts.map(line).join('\n')}
`,
  }
}

export const output: Output = {
  name: 'Skill',
  files() {
    const { sheets } = readSheets()
    const { supports, entrees } = readInventory()
    const rules = rulesIn(read(RULES))
    const links = Object.entries(supports).map(([name, label]) => `- **${label}** : \`${FOLDER}/supports/${name}.md\``)
    const skill = filled(SKILL, 'supports', `\n${links.join('\n')}\n`)
    return [
      { path: SKILL, content: filled(SKILL, 'bloquantes', blocking(rules), skill) },
      { path: REVIEW, content: filled(REVIEW, 'liste', checklist(rules)) },
      ...Object.entries(supports).map(([name, label]) => supportPage(name, label, sheets, entrees)),
    ]
  },
}
