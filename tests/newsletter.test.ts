// Couvre : outils/lib/newsletter.ts outils/sorties/mailpoet.ts outils/commandes/newsletter.ts outils/controles/visuels.ts modeles/newsletter/ modeles/en-tete-newsletter/ valeurs/
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Repository, valueOf } from './aide.ts'

interface Block {
  type: string
  blocks?: Block[]
  src?: string
  text?: string
  columnLayout?: string | false
  styles?: { block?: Record<string, string> }
}
const all = (block: Block): Block[] => [block, ...(block.blocks ?? []).flatMap(all)]

test('le fichier MailPoet suit les valeurs et le contenu, dans le format que MailPoet importe', () => {
  const design = new Repository()
  const before = valueOf(design, 'vert')
  design.replace('valeurs/balade.tokens.json', before, '#0B5D14')
  design.replace('modeles/newsletter/contenu.json', 'Que reste-t-il sur les branches ?', 'Qui chante déjà ?')
  assert.equal(design.run('generer').code, 0)

  const text = design.read('sorties/mailpoet/newsletter.json')
  const { name, categories, body } = JSON.parse(text) as { name: string; categories: string; body: { content: Block; globalStyles: { link: { fontColor: string } }; blockDefaults: object } }
  // What its importer reads (MailPoet 5.48.0): a name, categories written as text, a body with these three parts.
  assert.ok(name.length > 0)
  assert.ok((JSON.parse(categories) as string[]).includes('standard'))
  assert.deepEqual(Object.keys(body).sort(), ['blockDefaults', 'content', 'globalStyles'])
  assert.equal(body.globalStyles.link.fontColor, '#0B5D14')
  assert.ok(!text.includes('var(') && !text.includes(before))

  const blocks = all(body.content)
  const known = ['container', 'text', 'image', 'button', 'spacer', 'divider', 'footer']
  assert.deepEqual(blocks.filter((block) => !known.includes(block.type)), [])
  assert.ok(blocks.some((block) => block.text?.includes('Qui chante déjà\u00a0?')))
  assert.ok(blocks.some((block) => block.type === 'footer' && block.text?.includes('[link:subscription_unsubscribe_url]')))
  for (const { src } of blocks.filter((block) => block.type === 'image')) assert.match(src ?? '', /^https:\/\/\S+\.(png|jpg)$/)
  // One yellow button only.
  assert.equal(blocks.filter((block) => block.type === 'button' && block.styles?.block?.backgroundColor === '#FFCB00').length, 1)
  assert.match(design.read('modeles/newsletter/index.html'), /Qui chante déjà/)
})

test('une photo changée sans refaire les images est signalée, puis y arrive ; poids, encre et photos s’affichent', () => {
  const design = new Repository()
  design.replace('modeles/newsletter/contenu.json', '"photo": "cynorrhodons"', '"photo": "chanterelles-feuilles"')
  assert.equal(design.run('generer').code, 0)
  const missing = design.run('verifier', '--controles', 'modeles')
  assert.equal(missing.code, 1)
  assert.match(missing.output, /fichier absent, chanterelles-feuilles\.jpg/)

  assert.equal(design.run('newsletter').code, 0)
  const { code, output } = design.run('verifier', '--controles', 'modeles,visuels')
  assert.equal(code, 0, output)
  assert.match(output, /newsletter, images comprises : \d+ Ko, seuil 500 Ko/)
  assert.match(output, /affiche-mois, encre moyenne : \d+ %/)
  assert.match(output, /affiche-balade, assets\/photos\/bergeronnette\.webp : \d+ points par pouce, trop petite/)
})
