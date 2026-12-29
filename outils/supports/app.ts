import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { filesIn } from '../lib/repo.ts'
import type { Support } from '../lib/supports.ts'

const TEST = /^test\/.*_test\.dart$/
const run = (files: string[]) => [['flutter', 'test', '--no-pub', ...files]]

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
      const libraries = files.filter((file) => file.startsWith('lib/')).map((file) => `package:balade/${file.slice('lib/'.length)}`)
      const tests = filesIn('test', path).filter((file) => {
        if (!TEST.test(file)) return false
        if (files.includes(file)) return true
        const content = readFileSync(join(path, file), 'utf8')
        return libraries.some((library) => content.includes(`'${library}'`))
      })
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
