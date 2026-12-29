// Couvre : valeurs/ outils/lib/ outils/bel.ts outils/commandes/ outils/sorties/ outils/supports/ outils/controles/copies.ts outils/controles/contrastes.ts outils/controles/sorties.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { api, app, Repository } from './aide.ts'

test('une valeur changée à la source arrive dans l’app et dans l’API, sans modification à la main', () => {
  const design = new Repository()
  const flutter = app()
  const go = api()

  design.replace('valeurs/balade.tokens.json', '#0B6D14', '#0B5D14')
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
  edited.replace('pkg/valeurs/valeurs.go', '#0B6D14', '#5ABA84')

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

test('une valeur qui casse un contraste est refusée, et rien n’est écrit', () => {
  const design = new Repository()
  const before = design.read('sorties/css/valeurs.css')
  design.replace('valeurs/balade.tokens.json', '#4C5A4F', '#8A968D')

  const verified = design.run('verifier', '--controles', 'contrastes')
  assert.equal(verified.code, 1)
  assert.match(verified.output, /couleur-texte-second \(#8A968D\) sur couleur-surface \(#FFFFFF\) : contraste de 3,0, il en faut 4,5/)
  assert.equal(design.run('generer').code, 1)
  assert.equal(design.read('sorties/css/valeurs.css'), before)
})

test('un fichier généré oublié, modifié ou en trop fait échouer la vérification', () => {
  const design = new Repository()
  assert.equal(design.run('verifier', '--controles', 'sorties').code, 0)
  design.replace('sorties/go/valeurs.go', '#0B6D14', '#5ABA84')
  design.write('sorties/ancien.css', '')
  const { code, output } = design.run('verifier', '--controles', 'sorties')
  assert.equal(code, 1)
  assert.match(output, /sorties\/go\/valeurs\.go : à régénérer/)
  assert.match(output, /sorties\/ancien\.css : à retirer/)
})

test('chaque couleur porte son rendu imprimé, recalculé quand elle change', () => {
  const design = new Repository()
  // The green and its print come from the decided values (design-balades#8).
  assert.match(design.read('sorties/valeurs.json'), /"hex": "#0B6D14",\s+"cmjn": \[77, 0, 100, 46\],\s+"imprime": "#2C732F"/)
  design.replace('valeurs/balade.tokens.json', '#0B6D14', '#0C7D16')
  design.run('generer')
  assert.match(design.read('sorties/valeurs.json'), /"hex": "#0C7D16",\s+"cmjn": \[78, 0, 100, 33\],\s+"imprime": "#2F8334"/)
})

test('les mêmes noms partout : CSS, WordPress et MailPoet compris', () => {
  const design = new Repository()
  assert.match(design.read('sorties/css/valeurs.css'), /--couleur-texte-second: #4C5A4F;/)
  assert.match(design.read('sorties/dart/valeurs.dart'), /couleurTexteSecond = Color\(0xFF4C5A4F\)/)
  assert.match(design.read('sorties/go/valeurs.go'), /CouleurTexteSecond = "#4C5A4F"/)
  const wordpress = JSON.parse(design.read('sorties/wordpress/reglages.json'))
  assert.deepEqual(
    wordpress.settings.color.palette.find((color: { slug: string }) => color.slug === 'couleur-texte-second'),
    { slug: 'couleur-texte-second', name: 'Texte second', color: '#4C5A4F' },
  )
  const mailpoet = JSON.parse(design.read('sorties/mailpoet/styles.json'))
  assert.equal(mailpoet.globalStyles.text.fontColor, '#1C2A1E')
  assert.equal(mailpoet.globalStyles.link.fontColor, '#0B6D14')
})
