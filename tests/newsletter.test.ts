// Couvre : outils/lib/colline.ts outils/lib/paysage.ts composants/colline.css outils/lib/newsletter.ts outils/sorties/mailpoet.ts outils/commandes/newsletter.ts outils/controles/visuels.ts modeles/newsletter/ modeles/en-tete-newsletter/ valeurs/
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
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
  assert.match(design.read('modeles/newsletter/index.html'), /Qui chante déjà/)
})

interface Column {
  color: string | undefined
  blocks: Block[]
}
/** The rows of the newsletter, each with its colour and what it holds. */
const rows = (design: Repository): Column[] => {
  const { body } = JSON.parse(design.read('sorties/mailpoet/newsletter.json')) as { body: { content: Block } }
  return (body.content.blocks ?? []).map((row) => ({ color: row.styles?.block?.backgroundColor, blocks: all(row) }))
}
const words = (blocks: Block[]) => blocks.map((block) => block.text ?? '').join(' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('chaque balade a sa couleur, ses informations en texte et son propre bouton', () => {
  const design = new Repository()
  const rambles = rows(design).filter(({ blocks }) => blocks.some((block) => block.type === 'button' && block.styles?.block?.backgroundColor === valueOf(design, 'jaune')))
  assert.deepEqual(rambles.map(({ color }) => color), ['vert', 'vanille', 'menthe', 'vanille'].map((color) => valueOf(design, color)))
  // With its images blocked, only the words are left.
  assert.match(words(rambles[0]!.blocks), /samedi 16 janvier.*14h30.*Les petits fruits du bocage.*Concoret.*Val Fortina.*dès 15 €/)
  assert.match(words(rambles[1]!.blocks), /samedi 23 janvier.*14h.*La cueillette des champignons.*Forêt domaniale de Rennes.*Vera Lorenzetti.*dès 20 €/)
})

test('l’ordre des parties se change dans le contenu seul', () => {
  const design = new Repository()
  const content = JSON.parse(design.read('modeles/newsletter/contenu.json')) as { parties: { type: string }[] }
  const order = () => {
    const page = design.read('modeles/newsletter/index.html')
    const file = words(rows(design).flatMap(({ blocks }) => blocks))
    const inOrder = (text: string) => ['Les petits fruits du bocage', 'À guetter ce mois-ci'].sort((a, b) => text.indexOf(a) - text.indexOf(b))
    assert.deepEqual(inOrder(page), inOrder(file))
    return inOrder(file)
  }
  assert.deepEqual(order(), ['Les petits fruits du bocage', 'À guetter ce mois-ci'])
  content.parties.reverse()
  design.write('modeles/newsletter/contenu.json', JSON.stringify(content))
  assert.equal(design.run('generer').code, 0)
  assert.deepEqual(order(), ['À guetter ce mois-ci', 'Les petits fruits du bocage'])
  assert.equal(design.run('verifier', '--controles', 'modeles').code, 0)
})

test('des balades coupées par les nouvelles gardent la suite des couleurs, et leurs images', () => {
  const design = new Repository()
  interface Part {
    type: string
    balades?: object[]
  }
  const content = JSON.parse(design.read('modeles/newsletter/contenu.json')) as { parties: Part[] }
  const of = (type: string) => content.parties.find((part) => part.type === type)!
  const [rambles, news] = [of('balades'), of('nouvelles')]
  const [first, ...others] = rambles.balades!
  content.parties = [of('bonjour'), { ...rambles, balades: [first!] }, news, { ...rambles, balades: others }]
  design.write('modeles/newsletter/contenu.json', JSON.stringify(content))
  assert.equal(design.run('generer').code, 0)

  const colors = ['vert', 'vanille', 'menthe', 'vanille'].map((color) => valueOf(design, color))
  const shown = rows(design).filter(({ blocks }) => blocks.some((block) => block.type === 'button' && block.styles?.block?.backgroundColor === valueOf(design, 'jaune')))
  assert.deepEqual(shown.map(({ color }) => color), colors)
  // Every image it asks for is one that « pnpm bel newsletter » makes: those of the same four balades, in the same order.
  const { code, output } = design.run('verifier', '--controles', 'modeles')
  assert.equal(code, 0, output)
})

test('une photo, une couleur et un Personnage donnent l’image d’une balade : sa taille, son poids, sa couleur', async () => {
  const design = new Repository()
  const photo = join(design.path, 'ma photo.jpg')
  await sharp({ create: { width: 900, height: 1200, channels: 3, background: '#8899AA' } }).jpeg().toFile(photo)
  for (const [from, color] of [['cynorrhodons', 'menthe'], [photo, 'vert'], ['sans-photo', 'vanille']] as const) {
    const { code, output } = design.run('newsletter', from, color, 'loupe')
    assert.equal(code, 0, output)
    const file = join(design.path, /écrit : (\S+\.jpg)/.exec(output)?.[1] ?? 'absent')
    const { width, height, format } = await sharp(file).metadata()
    assert.deepEqual([width, height, format], [1320, 720, 'jpeg'])
    assert.ok(statSync(file).size <= 90_000, `${from} : ${statSync(file).size} octets`)
    // Its last line touches the flat colour of the text: a difference would draw a line between the two.
    const line = await sharp(file).extract({ left: 0, top: 719, width: 1320, height: 1 }).raw().toBuffer()
    const wanted = Buffer.from(valueOf(design, color).slice(1), 'hex')
    assert.ok(line.every((channel, index) => Math.abs(channel - (wanted[index % 3] ?? 0)) <= 2), `${from} : ${line.toString('hex', 0, 3)}`)
  }
})

test('une photo, une couleur ou une pose inconnue est refusée, et dite', () => {
  const design = new Repository()
  for (const [args, said] of [[['licorne', 'menthe', 'loupe'], /licorne/], [['cynorrhodons', 'rose', 'loupe'], /rose[^]*vert, vanille/], [['cynorrhodons', 'menthe', 'saut'], /saut[^]*loupe/]] as const) {
    const { code, output } = design.run('newsletter', ...args)
    assert.equal(code, 1)
    assert.match(output, said)
  }
})

test('une photo changée sans refaire les images est signalée, puis y arrive ; poids, encre et photos s’affichent', () => {
  const design = new Repository()
  design.replace('modeles/newsletter/contenu.json', '"photo": "cynorrhodons"', '"photo": "chanterelles-feuilles"')
  assert.equal(design.run('generer').code, 0)
  const missing = design.run('verifier', '--controles', 'modeles')
  assert.equal(missing.code, 1)
  assert.match(missing.output, /fichier absent, chanterelles-feuilles-vert-\S+\.jpg/)

  assert.equal(design.run('newsletter').code, 0)
  const { code, output } = design.run('verifier', '--controles', 'modeles,visuels')
  assert.equal(code, 0, output)
  assert.match(output, /newsletter, images comprises : \d+ Ko, seuil 500 Ko/)
  assert.match(output, /affiche-mois, encre moyenne : \d+ %/)
  assert.match(output, /affiche-balade, assets\/photos\/bergeronnette\.webp : \d+ points par pouce, trop petite/)
})
