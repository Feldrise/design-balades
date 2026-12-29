import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { filesIn, Refusal } from '../lib/repo.ts'
import type { Support } from '../lib/supports.ts'

/** Without it, the tests on a real Postgres are skipped, and `go test` says « ok ». */
const DATABASE = 'TEST_DATABASE_URL'

const MODULE = 'feldrise.com/balade'

/** The packages that have tests, each with every package of the API that its tests depend on, through any number of others. */
function testedPackages(path: string): Map<string, Set<string>> {
  let list: string
  try {
    // `-test` adds a line « x.test » for the tests of x. Not `-e`: it would drop a package that Go cannot read, and its tests with it.
    list = execFileSync('go', ['list', '-test', '-f', '{{.ImportPath}} {{join .Deps ","}}', './...'], { cwd: path, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })
  } catch (error) {
    throw new Refusal(`« go list » ne dit pas quels tests sont touchés : ${(error as { stderr?: string }).stderr || (error as Error).message}`)
  }
  const packages = new Map<string, Set<string>>()
  for (const [, name = '', dependencies = ''] of list.matchAll(/^(\S+)\.test (.*)$/gm)) {
    const folder = folderOf(name)
    // « x [y.test] » is x as built for the tests of y.
    const own = dependencies.split(',').map((dependency) => dependency.replace(/ \[.*$/, '')).filter((dependency) => dependency === MODULE || dependency.startsWith(`${MODULE}/`))
    packages.set(folder, new Set([folder, ...own.map(folderOf)]))
  }
  return packages
}
const folderOf = (name: string) => name.slice(MODULE.length + 1) || '.'

const run = (packages: string[]) => [['go', 'test', ...packages]]

export const support: Support = {
  name: 'api',
  label: 'l’API',
  recognises: (path) => existsSync(join(path, 'go.mod')) && /^module feldrise\.com\/balade$/m.test(readFileSync(join(path, 'go.mod'), 'utf8')),
  copies: [{ from: 'sorties/go/valeurs.go', to: 'pkg/valeurs/valeurs.go' }],
  code: {
    files: /\.go$/,
    except: /_test\.go$|^docs\//,
    colors: [/#[0-9a-fA-F]{6}\b/, /\b\w*[cC]olor\{\s*\d+\s*,\s*\d+\s*,\s*\d+/, /\[3\]uint8\{\s*\d+/, /\.Set(?:Fill|Text|Stroke)Color\(\s*\d+/],
  },
  texts: /\.(html|tmpl)$/,
  tests: {
    all: [['go', 'vet', './...'], ...run(['./...'])],
    touched(path, files) {
      const packages = testedPackages(path)
      const folders = new Set([...packages.values()].flatMap((dependencies) => [...dependencies]))
      const own = new Set<string>()
      const changed = new Set<string>()
      for (const file of files) {
        if (file.endsWith('_test.go')) own.add(dirname(file))
        else if (file.endsWith('.go')) changed.add(dirname(file))
        // An e-mail template is read by the package that sends it.
        else if (file.startsWith('emails/')) changed.add('pkg/notifications/email')
        else if (!file.endsWith('.md')) {
          // A font or an image belongs to the package above it.
          let folder = dirname(file)
          while (folder !== '.' && !folders.has(folder)) folder = dirname(folder)
          if (folder !== '.') changed.add(folder)
        }
      }
      const touched = [...packages].filter(([folder, dependencies]) => own.has(folder) || [...changed].some((name) => dependencies.has(name)))
      return touched.length > 0 ? run(touched.map(([folder]) => `./${folder}`)) : []
    },
    named(names) {
      const packages = names.map((name) => name.replace(/^\.\//, '')).filter((name) => /^(pkg|database|config|helper)\//.test(name))
      return packages.length > 0 ? run(packages.map((name) => `./${name}`)) : []
    },
    skipped(path, commands) {
      if (process.env[DATABASE]) return undefined
      const launched = commands.filter((command) => command[1] === 'test').flatMap((command) => command.slice(2))
      const tests = filesIn('.', path).filter((file) => file.endsWith('_test.go') && readFileSync(join(path, file), 'utf8').includes('testharness.New('))
      const folders = [...new Set(tests.map((file) => dirname(file)))].filter((folder) => launched.some((name) => name === './...' || name === `./${folder}` || (name.endsWith('/...') && `./${folder}/`.startsWith(name.slice(0, -3)))))
      return folders.length > 0 ? `tests Postgres sautés, ${DATABASE} n’est pas donnée : ${folders.join(', ')}` : undefined
    },
  },
  weights: (path) =>
    filesIn('emails', path)
      .filter((file) => file.endsWith('.html'))
      .map((file) => ({ label: `${file}, sans ses images`, bytes: statSync(join(path, file)).size, limit: 'email' })),
}
