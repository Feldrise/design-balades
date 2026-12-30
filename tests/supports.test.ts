// Couvre : outils/lib/ outils/supports/ outils/commandes/verifier.ts outils/controles/copies.ts outils/controles/couleurs-du-support.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { api, app, Folder, Repository, valueOf } from './aide.ts'

const CONTROLS = 'copies,couleurs-du-support'

test('un Support à jour et sans couleur en dur passe, quel que soit le nom de son dossier', () => {
  const design = new Repository()
  const flutter = app()
  const go = api()
  design.run('copier', flutter.path, go.path)
  const { code, output } = design.run('verifier', flutter.path, go.path, '--controles', CONTROLS)
  assert.equal(code, 0, output)
})

test('les couleurs écrites à la main dans l’app sont refusées, avec leur ligne', () => {
  const design = new Repository()
  const flutter = app()
  design.run('copier', flutter.path)
  flutter.write('lib/page.dart', 'final a = Color(0xff5aba84);\nfinal b = Colors.orange;\nfinal c = Colors.white70;\nfinal d = Colors.transparent;\nfinal e = ManagementColors.pending;\n')
  flutter.write('web/index.html', `<style>body { background: #F6F8F4; color: ${valueOf(design, 'encre').toLowerCase()} }</style>&#8217;`)
  const { code, output } = design.run('verifier', flutter.path, '--controles', CONTROLS)
  assert.equal(code, 1)
  for (const expected of ['lib/page.dart:1 : Color(0xff5aba84)', 'lib/page.dart:2 : Colors.orange', 'lib/page.dart:3 : Colors.white70', 'web/index.html:1 : #F6F8F4'])
    assert.ok(output.includes(expected), `${expected}\n${output}`)
  assert.doesNotMatch(output, /page\.dart:[45]|#8217/)
})

test('dans l’API, un e-mail peut écrire nos valeurs en dur, mais pas d’autres couleurs ; le code Go n’en écrit aucune', () => {
  const design = new Repository()
  const go = api()
  design.run('copier', go.path)
  go.write('emails/reservation.html', `<td bgcolor="${valueOf(design, 'fond')}" style="color:${valueOf(design, 'vert').toLowerCase()}">\n<td style="background:#5ABA84">`)
  go.write('pkg/bon/pdf.go', 'package bon\n\ntype color [3]uint8\n\nvar green = color{11, 109, 20}\n')
  const { code, output } = design.run('verifier', go.path, '--controles', CONTROLS)
  assert.equal(code, 1)
  assert.ok(output.includes('emails/reservation.html:2 : #5ABA84'), output)
  assert.ok(output.includes('pkg/bon/pdf.go:5 : color{11, 109, 20'), output)
  assert.doesNotMatch(output, /reservation\.html:1/)
})

test('un dossier qui n’est ni l’app ni l’API est refusé clairement', () => {
  const design = new Repository()
  const { code, output } = design.run('verifier', new Folder('autre').path)
  assert.equal(code, 1)
  assert.match(output, /n’est pas un Support connu/)
})
