// Couvre : outils/lib/ outils/supports/ outils/commandes/verifier.ts outils/controles/tests-du-support.ts
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { api, app, Folder, Repository } from './aide.ts'

/** The one of this machine: `go list` reads the code, it runs none of it. */
const GO = execFileSync('sh', ['-c', 'command -v go'], { encoding: 'utf8' }).trim()

/** A stand-in for `flutter` and `go`, the external tools: it only writes down how it was called. */
function tools() {
  const folder = new Folder('outils')
  for (const tool of ['flutter', 'go']) {
    folder.write(tool, `#!/bin/sh\n[ "${tool} $1" = "go list" ] && exec "${GO}" "$@"\necho "APPEL ${tool} $*"\n[ "$ECHEC" = "${tool}" ] && exit 1\nexit 0\n`)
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

test('un changement touche aussi les tests qui n’en dépendent que par d’autres fichiers', () => {
  tools()
  const design = new Repository()
  const only = ['--controles', 'tests-du-support']

  const flutter = app()
  flutter.write('lib/bouton.dart', "import 'package:flutter/material.dart';\nimport 'themes/valeurs.dart';\n")
  flutter.write('lib/pages/accueil.dart', "import '../bouton.dart'\n    if (dart.library.html) '../bouton_web.dart';\n")
  flutter.write('lib/bouton_web.dart', "part 'bouton_web.g.dart';\n")
  flutter.write('lib/bouton_web.g.dart', "part of 'bouton_web.dart';\n")
  flutter.write('lib/autre.dart', '// Rien.\n')
  flutter.write('test/aide.dart', "export 'package:balade/pages/accueil.dart';\n")
  flutter.write('test/pages/accueil_test.dart', "import '../aide.dart';\n")
  flutter.write('test/autre_test.dart', "import 'package:balade/autre.dart';\n")
  design.run('copier', flutter.path)
  flutter.commit()
  for (const file of ['lib/themes/valeurs.dart', 'lib/bouton_web.g.dart']) {
    const before = flutter.read(file)
    flutter.write(file, `${before}// Changé.\n`)
    assert.match(design.run('verifier', flutter.path, ...only).output, /flutter test --no-pub test\/pages\/accueil_test\.dart\n/, file)
    flutter.write(file, before)
  }

  const go = api()
  go.write('pkg/pdf/pdf.go', 'package pdf\n\nimport "feldrise.com/balade/pkg/valeurs"\n\nvar Vert = valeurs.CouleurVert\n')
  go.write('pkg/pdf/fonts/lato.ttf', 'police')
  go.write('pkg/bon/bon.go', 'package bon\n\nimport "feldrise.com/balade/pkg/pdf"\n\nvar Vert = pdf.Vert\n')
  go.write('pkg/bon/bon_test.go', 'package bon_test\n\nimport (\n\t"testing"\n\n\t"feldrise.com/balade/pkg/bon"\n)\n\nfunc TestBon(t *testing.T) { _ = bon.Vert }\n')
  go.write('pkg/autre/autre_test.go', 'package autre\n\nimport "testing"\n\nfunc TestAutre(t *testing.T) {}\n')
  design.run('copier', go.path)
  go.commit()
  assert.match(design.run('verifier', go.path, ...only).output, /aucun test touché/)
  for (const file of ['pkg/valeurs/valeurs.go', 'pkg/pdf/fonts/lato.ttf']) {
    const before = go.read(file)
    go.write(file, `${before}// Changé.\n`)
    assert.match(design.run('verifier', go.path, ...only).output, /go test \.\/pkg\/bon\n/, file)
    go.write(file, before)
  }

  // A test that Go cannot read would leave the graph without a word.
  go.write('pkg/bon/bon_test.go', `//go:build invalid &&\n${go.read('pkg/bon/bon_test.go')}`)
  const unreadable = design.run('verifier', go.path, ...only)
  assert.equal(unreadable.code, 1, unreadable.output)
  assert.match(unreadable.output, /bon_test\.go/)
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
