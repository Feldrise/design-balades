// Couvre : fiches/ exemples/ modeles/ assets/ composants/ outils/lib/ outils/controles/ MARQUES.md skills/ outils/sorties/skill.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPoster, Repository } from './aide.ts'

const verify = (design: Repository, ...args: string[]) => design.run('verifier', '--controles', 'fiches,exemples,modeles,images,regles', ...args)

test('une règle Bloquante changée sans régénérer le skill est signalée, puis y arrive', () => {
  const design = new Repository()
  design.replace('fiches/commun/regles.md', '44 px au moins, dans les deux sens.', '46 px au moins, dans les deux sens.')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /« Zone à toucher\. » n’est pas la même dans le skill/)

  assert.equal(design.run('generer').code, 0)
  assert.equal(verify(design).code, 0)
  assert.match(design.read('skills/design-balades/SKILL.md'), /46 px au moins/)
})

test('le skill mène chaque Support à ses seules Fiches', () => {
  const design = new Repository()
  const mail = design.read('skills/design-balades/supports/email.md')
  assert.match(mail, /fiches\/commun\/ticket\.md/)
  assert.doesNotMatch(mail, /fiches\/commun\/icones\.md/)
})

test('à l’accueil et au programme, chaque balade se lit dans l’ordre : quand, quoi, où et avec qui, combien', () => {
  const design = new Repository()
  for (const name of ['accueil', 'programme']) {
    const page = design.read(`modeles/${name}/index.html`)
    const walks = [...(/<ul class="bel-paysages">([^]*?)<\/ul>/.exec(page)?.[1] ?? '').matchAll(/<li[^>]*>([^]*?)<\/li>/g)].map((match) => (match[1] ?? '').replace(/<[^>]+>/g, ' ').replaceAll('&nbsp;', ' ').replace(/\s+/g, ' ').trim())
    assert.ok(walks.length >= 4, name)
    for (const walk of walks) assert.match(walk, /^\S+ \d+ \S+ \d+h(\d\d)? dure \d+h(\d\d)? .+ [Aa]vec .+ dès \d+ € (\d+ places|Plus que \d places?|Complet, liste d'attente)$/, name)
  }
})

test('un Modèle qui écrit une couleur à lui, appelle un fichier absent ou charge un site extérieur est refusé', () => {
  const design = new Repository()
  addPoster(design)
  design.replace('modeles/essai/index.html', '<h1>', '<style>h1 { color: #5ABA84 }</style><script src="https://example.com/a.js"></script><h1>')
  design.replace('modeles/essai/index.html', 'dos.svg', 'debout.svg')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /modeles\/essai\/index\.html:\d+ : couleur hors du design system, #5ABA84/)
  assert.match(output, /modeles\/essai\/index\.html : fichier absent, \.\.\/\.\.\/assets\/personnages\/debout\.svg/)
  assert.match(output, /modeles\/essai\/index\.html : adresse extérieure, https:\/\/example\.com\/a\.js/)
})

test('une photo sans fiche, ou d’une personne sans accord noté, est refusée', () => {
  const design = new Repository()
  design.remove('assets/photos/cerf.json')
  design.replace('assets/photos/guide-vera.json', '"accord"', '"note"')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /assets\/photos\/cerf\.webp : il manque sa fiche/)
  assert.match(output, /assets\/photos\/guide-vera\.json : une personne reconnaissable demande un « accord »/)
})
