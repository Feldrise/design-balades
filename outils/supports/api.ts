import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { filesIn } from '../lib/repo.ts'
import type { Support } from '../lib/supports.ts'

/** Without it, the tests on a real Postgres are skipped, and `go test` says « ok ». */
const DATABASE = 'TEST_DATABASE_URL'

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
      const tests = filesIn('.', path).filter((file) => file.endsWith('_test.go'))
      // An e-mail template is read by the package that sends it.
      const sources = files.map((file) => (/^emails\//.test(file) ? 'pkg/notifications/email/service.go' : file)).filter((file) => file.endsWith('.go') || /\/(fonts|images)\//.test(file))
      const changed = new Set(sources.map((file) => dirname(file).replace(/\/(fonts|images)$/, '')))
      const packages = tests
        .filter((test) => changed.has(dirname(test)) || [...changed].some((folder) => readFileSync(join(path, test), 'utf8').includes(`"feldrise.com/balade/${folder}"`)))
        .map((test) => `./${dirname(test)}`)
      return packages.length > 0 ? run([...new Set(packages)]) : []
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
