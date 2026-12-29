import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'
import { filesIn } from '../lib/repo.ts'
import type { Support } from '../lib/supports.ts'

const TEST = /^test\/.*_test\.dart$/
const run = (files: string[]) => [['flutter', 'test', '--no-pub', ...files]]

/** The files of the app that a Dart file imports, exports or is made of, whatever the platform. */
function usedBy(file: string, content: string): string[] {
  const lines = [...content.matchAll(/^\s*(?:import|export|part(?!\s+of\b))\s([^;]+);/gm)].map((match) => match[1] ?? '')
  const addresses = lines.flatMap((line) => [...line.matchAll(/['"]([^'"]+\.dart)['"]/g)].map((match) => match[1] ?? ''))
  return addresses.flatMap((address) => {
    if (address.startsWith('package:balade/')) return [`lib/${address.slice('package:balade/'.length)}`]
    return /^\w+:/.test(address) ? [] : [normalize(join(dirname(file), address))]
  })
}

/** These files, and every Dart file that depends on one of them, through any number of others. */
function dependents(path: string, files: string[]): Set<string> {
  const users = new Map<string, string[]>()
  for (const file of [...filesIn('lib', path), ...filesIn('test', path)].filter((name) => name.endsWith('.dart')))
    for (const used of usedBy(file, readFileSync(join(path, file), 'utf8'))) users.set(used, [...(users.get(used) ?? []), file])
  const reached = new Set(files)
  // A set also gives what is added to it on the way.
  for (const file of reached) for (const user of users.get(file) ?? []) reached.add(user)
  return reached
}

/** What a first visit downloads from a web build: the code, compressed as the host should send it, and the fonts. */
function firstVisit(path: string) {
  const build = join(path, 'build/web')
  if (!existsSync(build)) return []
  const files = filesIn('build/web', path).filter((file) => /main\.dart\.js$|flutter_bootstrap\.js$|index\.html$|canvaskit\.wasm$|\.(ttf|otf|woff2)$/.test(file) && !/chromium|experimental|skwasm/.test(file))
  const bytes = files.reduce((sum, file) => sum + gzipSync(readFileSync(join(path, file))).length, 0)
  return [{ label: 'première visite, code et polices compressés, sans les images', bytes, limit: 'app' }]
}

export const support: Support = {
  name: 'app',
  label: 'l’app',
  recognises: (path) => existsSync(join(path, 'pubspec.yaml')) && /^name: balade$/m.test(readFileSync(join(path, 'pubspec.yaml'), 'utf8')),
  copies: [{ from: 'sorties/dart/valeurs.dart', to: 'lib/themes/valeurs.dart' }],
  code: {
    files: /^lib\/.*\.dart$/,
    except: /\.(g|freezed)\.dart$/,
    // White is one of our values, and a transparent one is no colour.
    colors: [/\bColor\(\s*0x[0-9a-fA-F]+\)/, /\bColor\.from\w+\([^)]*\)?/, /\b(?:Cupertino)?Colors\.(?!transparent\b|white\b)\w+/],
  },
  texts: /^(web\/(index\.html|manifest\.json)|pubspec\.yaml|android\/app\/src\/main\/res\/.*\.xml)$/,
  tests: {
    all: [['flutter', 'analyze', '--no-pub'], ...run([])],
    touched(path, files) {
      const reached = dependents(path, files)
      const tests = filesIn('test', path).filter((file) => TEST.test(file) && reached.has(file))
      return tests.length > 0 ? run(tests) : []
    },
    named(names) {
      const files = names.filter((name) => TEST.test(name))
      return files.length > 0 ? run(files) : []
    },
  },
  unweighed: (path) => (existsSync(join(path, 'build/web')) ? undefined : 'première visite non mesurée : construire d’abord l’app web'),
  weights: (path) => [
    ...firstVisit(path),
    ...filesIn('assets/images', path).map((file) => ({ label: file, bytes: statSync(join(path, file)).size, limit: 'photo' })),
  ],
}
