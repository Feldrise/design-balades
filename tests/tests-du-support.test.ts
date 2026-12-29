// Couvre : outils/lib/ outils/supports/ outils/commandes/verifier.ts outils/controles/tests-du-support.ts
import assert from 'node:assert/strict'
import { chmodSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { api, app, Folder, Repository } from './aide.ts'

/** A stand-in for `flutter` and `go`, the external tools: it only writes down how it was called. */
function tools() {
  const folder = new Folder('outils')
  for (const tool of ['flutter', 'go']) {
    folder.write(tool, `#!/bin/sh\necho "APPEL ${tool} $*"\n[ "$ECHEC" = "${tool}" ] && exit 1\nexit 0\n`)
    chmodSync(join(folder.path, tool), 0o755)
  }
  process.env.PATH = `${folder.path}:${process.env.PATH}`
}

test('en mode rapide, seuls les tests touchés ou nommés du Support sont lancés ; en complet, tous', () => {
  tools()
  const design = new Repository()
  const flutter = app()
  flutter.write('lib/a.dart', 'const a = 1;\n')
  flutter.write('test/a_test.dart', "import 'package:balade/a.dart';\n")
  flutter.write('test/b_test.dart', "import 'package:balade/b.dart';\n")
  design.run('copier', flutter.path)
  flutter.commit()
  const only = ['--controles', 'tests-du-support']
  assert.match(design.run('verifier', flutter.path, ...only).output, /aucun test touché/)

  flutter.write('lib/a.dart', 'const a = 2;\n')
  const touched = design.run('verifier', flutter.path, ...only).output
  assert.match(touched, /flutter test --no-pub test\/a_test\.dart(?! test\/b)/)

  const named = design.run('verifier', flutter.path, '--tests', 'test/b_test.dart', ...only).output
  assert.match(named, /flutter test --no-pub test\/b_test\.dart/)

  assert.match(design.run('verifier', flutter.path, '--complet', ...only).output, /flutter test --no-pub\n/)
})

test('un test du Support qui échoue fait échouer la vérification', () => {
  tools()
  const design = new Repository()
  const go = api()
  design.run('copier', go.path)
  go.commit()
  process.env.ECHEC = 'go'
  try {
    const { code, output } = design.run('verifier', go.path, '--complet', '--controles', 'tests-du-support')
    assert.equal(code, 1)
    assert.match(output, /APPEL go/)
  } finally {
    delete process.env.ECHEC
  }
})

test('sans base de données, les tests Postgres sautés sont dits ; en complet, la vérification échoue', () => {
  tools()
  const design = new Repository()
  const go = api()
  go.write('pkg/bons/bons_test.go', 'package bons\n\nfunc TestBon(t *testing.T) { testharness.New(t) }\n')
  go.write('pkg/texte/texte_test.go', 'package texte\n')
  design.run('copier', go.path)
  go.commit()
  const verify = (...args: string[]) => design.run('verifier', go.path, '--controles', 'tests-du-support', ...args)
  const given = process.env.TEST_DATABASE_URL
  delete process.env.TEST_DATABASE_URL
  try {
    const quick = verify('--tests', 'pkg/bons')
    assert.equal(quick.code, 0, quick.output)
    assert.match(quick.output, /⚠ tests Postgres sautés, TEST_DATABASE_URL n’est pas donnée : pkg\/bons\n/)
    assert.doesNotMatch(quick.output, /Tout est bon/)
    // A package without a database has nothing to say.
    assert.match(verify('--tests', 'pkg/texte').output, /Tout est bon/)

    const full = verify('--complet')
    assert.equal(full.code, 1, full.output)
    assert.match(full.output, /✖ tests Postgres sautés/)

    process.env.TEST_DATABASE_URL = 'postgres://essai'
    assert.match(verify('--complet').output, /Tout est bon/)
  } finally {
    if (given === undefined) delete process.env.TEST_DATABASE_URL
    else process.env.TEST_DATABASE_URL = given
  }
})
