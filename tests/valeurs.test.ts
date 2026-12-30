// Couvre : valeurs/ assets/impression/ outils/lib/ outils/bel.ts outils/commandes/ outils/sorties/ outils/controles/contrastes.ts outils/controles/sorties.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Repository, valueOf } from './aide.ts'

test('une valeur qui casse un contraste est refusée, et rien n’est écrit', () => {
  const design = new Repository()
  const before = design.read('sorties/css/valeurs.css')
  design.replace('valeurs/balade.tokens.json', '#4C5A4F', '#8A968D')

  const verified = design.run('verifier', '--controles', 'contrastes')
  assert.equal(verified.code, 1)
  assert.match(verified.output, /couleur-texte-second \(#8A968D\) sur couleur-surface \(#FFFFFF\) : contraste de 3,0\d, il en faut 4,5/)
  assert.equal(design.run('generer').code, 1)
  assert.equal(design.read('sorties/css/valeurs.css'), before)
})

test('un texte blanc sur la menthe est refusé, l’encre y est admise pour une date ou un prix', () => {
  const design = new Repository()
  const shown = JSON.parse(design.read('sorties/valeurs.json')) as { valeurs: { nom: string; contrastes?: { sur: string; pour: string; rapport: number }[] }[] }
  const ink = shown.valeurs.find((value) => value.nom === 'couleur-encre')?.contrastes?.find((pair) => pair.sur === 'couleur-menthe')
  assert.equal(ink?.pour, 'pratique')
  assert.ok(ink.rapport >= 7)

  const source = JSON.parse(design.read('valeurs/balade.tokens.json'))
  source.couleur.surface.$extensions['com.baladeecologique'].contraste.push({ sur: 'menthe', pour: 'grand' })
  design.write('valeurs/balade.tokens.json', JSON.stringify(source))
  const { code, output } = design.run('verifier', '--controles', 'contrastes')
  assert.equal(code, 1)
  assert.match(output, /couleur-surface \(#FFFFFF\) sur couleur-menthe \(#[0-9A-F]{6}\) : contraste de 2,\d\d, il en faut 3/)
})

test('une couleur changée à la source change dans toutes les sorties, et les noms retirés n’y sont plus', () => {
  const design = new Repository()
  const before = valueOf(design, 'menthe')
  design.replace('valeurs/balade.tokens.json', before, '#5CBB85')
  assert.equal(design.run('generer').code, 0)
  for (const file of ['css/valeurs.css', 'dart/valeurs.dart', 'go/valeurs.go', 'valeurs.json', 'wordpress/reglages.json']) assert.match(design.read(`sorties/${file}`), /5CBB85/, file)
  const outputs = design.git('ls-files', 'sorties').split('\n')
  assert.ok(outputs.length > 10)
  for (const file of outputs) {
    const content = design.read(file)
    assert.ok(!content.includes(before) && !content.includes(before.slice(1)), `${file} garde l’ancienne menthe`)
    assert.doesNotMatch(content, /couleur-?(ticket|ovale|rose|bleu)\b/i, file)
  }
})

test('un fichier généré oublié, modifié ou en trop fait échouer la vérification', () => {
  const design = new Repository()
  assert.equal(design.run('verifier', '--controles', 'sorties').code, 0)
  design.replace('sorties/go/valeurs.go', valueOf(design, 'vert'), '#5ABA84')
  design.write('sorties/ancien.css', '')
  const { code, output } = design.run('verifier', '--controles', 'sorties')
  assert.equal(code, 1)
  assert.match(output, /sorties\/go\/valeurs\.go : à régénérer/)
  assert.match(output, /sorties\/ancien\.css : à retirer/)
})

test('chaque couleur porte son rendu imprimé, recalculé quand elle change', () => {
  const design = new Repository()
  // Two greens whose print is known (design-balades#8), on a colour that no contrast holds.
  design.replace('valeurs/balade.tokens.json', valueOf(design, 'filet'), '#0B6D14')
  design.run('generer')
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
  assert.equal(mailpoet.globalStyles.text.fontColor, valueOf(design, 'encre'))
  assert.equal(mailpoet.globalStyles.link.fontColor, valueOf(design, 'vert'))
})
