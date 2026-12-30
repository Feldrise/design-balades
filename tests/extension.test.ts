// Couvre : wordpress/ outils/commandes/extension.ts outils/lib/zip.ts outils/sorties/wordpress.ts outils/controles/extension.ts composants/
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { test } from 'node:test'
import { Repository, valueOf } from './aide.ts'

const PLACE = 'wordpress/construit/balade-ecologique'

test('l’extension se construit avec nos valeurs, nos polices et nos éléments, et tient dans une archive', () => {
  const design = new Repository()
  design.replace('valeurs/balade.tokens.json', valueOf(design, 'fond'), '#EFF4ED')
  design.run('generer')
  const { code, output } = design.run('extension')
  assert.equal(code, 0, output)

  const settings = JSON.parse(design.read(`${PLACE}/reglages.json`)).settings
  assert.ok(settings.color.palette.some((color: { color: string }) => color.color === '#EFF4ED'))
  assert.match(design.read(`${PLACE}/elements.css`), /--couleur-fond: #EFF4ED[^]*\.bel-ticket__souche/)

  const listed = execFileSync('unzip', ['-l', join(design.path, 'wordpress/construit/balade-ecologique.zip')], { encoding: 'utf8' })
  for (const file of ['balade-ecologique.php', 'compositions/ticket.php', 'polices/ZillaSlab-Bold.woff2', 'images/scene-cerf.webp']) assert.match(listed, new RegExp(`balade-ecologique/${file.replaceAll('.', '\\.')}`))
  execFileSync('unzip', ['-tq', join(design.path, 'wordpress/construit/balade-ecologique.zip')])
})

test('le haut de page s’insère tout fait, avec sa Colline ; l’éditeur n’a que la palette des valeurs', () => {
  const design = new Repository()
  assert.equal(design.run('extension').code, 0)
  assert.match(design.read(`${PLACE}/compositions/ouverture.php`), /bel-haut[^]*<h1[^]*is-style-jaune[^]*wp:image/)
  assert.match(design.read(`${PLACE}/elements.css`), /--colline-page:/)
  const { palette } = JSON.parse(design.read(`${PLACE}/reglages.json`)).settings.color as { palette: { color: string }[] }
  const source = Object.values((JSON.parse(design.read('valeurs/balade.tokens.json')) as { couleur: Record<string, { $value?: string }> }).couleur).flatMap((value) => value.$value ?? [])
  assert.deepEqual(palette.map(({ color }) => color).sort(), source.sort())
})

test('l’éditeur de la vitrine ne reçoit pas la taille réservée aux tables de l’espace guide', () => {
  const settings = JSON.parse(new Repository().read('sorties/wordpress/reglages.json')).settings
  const sizes = settings.typography.fontSizes.map((size: { slug: string }) => size.slug)
  assert.deepEqual(sizes, ['texte-14', 'texte-16', 'texte-17', 'texte-20', 'texte-26', 'texte-35', 'texte-46'])
})

test('une classe que rien ne met en forme est refusée ; deux boutons jaunes, un Conseil, sont seulement dits', () => {
  const design = new Repository()
  const verify = () => design.run('verifier', '--controles', 'extension')
  assert.equal(verify().code, 0, verify().output)
  const button = /<!-- wp:button \{"className":"is-style-jaune"[^]*?<!-- \/wp:button -->/.exec(design.read('wordpress/balade-ecologique/compositions/bouton.php'))?.[0] ?? ''
  design.replace('wordpress/balade-ecologique/compositions/bouton.php', button, `${button}\n${button}`)
  const advised = verify()
  assert.equal(advised.code, 0, advised.output)
  assert.match(advised.output, /· .*bouton\.php : 2 boutons jaunes/)

  design.replace('wordpress/balade-ecologique/compositions/ticket.php', 'bel-ticket__souche', 'bel-ticket__bas')
  const { code, output } = verify()
  assert.equal(code, 1)
  assert.match(output, /ticket\.php : classe inconnue, bel-ticket__bas/)
})
