// Couvre : valeurs/ outils/lib/outputs.ts outils/lib/supports.ts outils/lib/repo.ts outils/bel.ts outils/commandes/ outils/sorties/ outils/supports/ outils/controles/copies.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { api, app, Repository, valueOf } from './aide.ts'

test('une valeur changée à la source arrive dans l’app et dans l’API, sans modification à la main', () => {
  const design = new Repository()
  const flutter = app()
  const go = api()

  design.replace('valeurs/balade.tokens.json', valueOf(design, 'vert'), '#0B5D14')
  assert.equal(design.run('generer').code, 0)
  design.commit()
  assert.equal(design.run('copier', flutter.path, go.path).code, 0)

  assert.match(flutter.read('lib/themes/valeurs.dart'), /couleurVert = Color\(0xFF0B5D14\)/)
  assert.match(go.read('pkg/valeurs/valeurs.go'), /CouleurVert\s+= "#0B5D14"/)
  const { code, output } = design.run('comparer', flutter.path, go.path)
  assert.equal(code, 0, output)
})

test('une copie en retard et une copie modifiée à la main sont signalées, chacune avec sa raison', () => {
  const design = new Repository()
  const late = app()
  const edited = api()
  const origin = design.git('rev-parse', '--short', 'HEAD')
  assert.equal(design.run('copier', late.path, edited.path).code, 0)
  assert.match(late.read('lib/themes/valeurs.dart'), new RegExp(`ne pas modifier à la main[^]*Commit d’origine : ${origin}\\.`))
  edited.replace('pkg/valeurs/valeurs.go', valueOf(design, 'vert'), '#5ABA84')

  design.replace('valeurs/balade.tokens.json', '#FFCB00', '#FFCC00')
  design.run('generer')
  design.commit()

  const { code, output } = design.run('comparer', late.path, edited.path)
  assert.equal(code, 1)
  assert.match(output, new RegExp(`valeurs\\.dart : en retard, copié au commit ${origin}`))
  assert.match(output, /valeurs\.go : différent du fichier généré : modifié à la main/)
})

test('un commit qui ne change aucune valeur ne met pas les copies en retard', () => {
  const design = new Repository()
  const flutter = app()
  design.run('copier', flutter.path)
  design.write('note.md', 'Rien à voir')
  design.commit()
  assert.equal(design.run('comparer', flutter.path).code, 0)
})

test('une copie faite avant le commit des valeurs n’est pas tenue pour à jour', () => {
  const design = new Repository()
  const flutter = app()
  design.replace('valeurs/balade.tokens.json', '#FFCB00', '#FFCC00')
  design.run('generer')
  design.run('copier', flutter.path)
  design.commit()
  const { code, output } = design.run('comparer', flutter.path)
  assert.equal(code, 1)
  assert.match(output, /pas encore commitées/)
})
