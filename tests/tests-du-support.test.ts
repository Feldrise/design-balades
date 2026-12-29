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
