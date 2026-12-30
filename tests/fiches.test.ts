// Couvre : fiches/ exemples/ modeles/ assets/ composants/ outils/lib/ outils/controles/ MARQUES.md
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPoster, MARK, markAsComing, Repository, SHEET } from './aide.ts'

const verify = (design: Repository, ...args: string[]) => design.run('verifier', '--controles', 'fiches,exemples,modeles,images,regles', ...args)

test('les Fiches de ce dépôt sont complètes, et ce qui reste à venir est annoncé', () => {
  const design = new Repository()
  markAsComing(design, 'montrer/flyer')
  const { code, output } = verify(design)
  assert.equal(code, 0, output)
  assert.match(output, /à venir[^\n]*issues\/1 : montrer\/flyer/)
})

test('une entrée P1 sans Fiche et sans marque « à venir » fait échouer la vérification', () => {
  const design = new Repository()
  design.remove('fiches/commun/bouton.md')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /« Bouton » est P1 et n’a pas de Fiche : écrire fiches\/commun\/bouton\.md/)
})

test('le mode complet refuse toute Fiche encore à venir', () => {
  const design = new Repository()
  markAsComing(design, 'montrer/flyer')
  const { code, output } = verify(design, '--complet')
  assert.equal(code, 1)
  assert.match(output, /fiches\/montrer\/flyer\.md est encore à venir/)
})

test('une Fiche et son Modèle s’ajoutent par de nouveaux fichiers seulement, une fois leur marque levée', () => {
  const design = new Repository()
  markAsComing(design, 'montrer/flyer')
  addPoster(design)
  const before = verify(design)
  assert.equal(before.code, 1)
  assert.match(before.output, /fiches\/a-venir\/essai\.json : fiches\/montrer\/flyer\.md existe, retirer sa marque/)

  design.remove(MARK)
  const after = verify(design)
  assert.equal(after.code, 0, after.output)
})

test('une Fiche incomplète est refusée : rubrique, exemple, lien ou valeur recopiée', () => {
  const design = new Repository()
  design.replace('fiches/commun/bouton.md', '## Accessibilité', '## Divers')
  design.replace('fiches/commun/ticket.md', '<!-- exemple: confirme -->', '<!-- exemple: absent -->')
  design.replace('fiches/commun/scene.md', '(personnages.md)', '(bonshommes.md)')
  design.replace('fiches/commun/logo.md', 'en vert,', 'en vert #0B6D14,')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /commun\/bouton\.md : il manque la rubrique « Accessibilité »/)
  assert.match(output, /commun\/ticket\.md : exemple introuvable, exemples\/commun\/ticket\/absent\.html/)
  assert.match(output, /exemples\/commun\/ticket\/confirme\.html : aucune Fiche ne le montre/)
  assert.match(output, /commun\/scene\.md : lien vers un fichier absent, bonshommes\.md/)
  assert.match(output, /commun\/logo\.md : valeur recopiée, #0B6D14/)
})

test('un nom de valeur qui n’existe pas, ou plus, est refusé dans un élément, un exemple et un Modèle', () => {
  const design = new Repository()
  design.replace('composants/ticket.css', 'var(--couleur-vanille)', 'var(--couleur-ticket)')
  design.replace('exemples/commun/bouton/principal.html', '<button', '<button style="color: var(--couleur-rose)"')
  design.replace('modeles/accueil/index.html', '<main', '<main style="gap: var(--espace-15)"')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /composants\/ticket\.css:\d+ : valeur inconnue, --couleur-ticket/)
  assert.match(output, /bouton\/principal\.html:1 : valeur inconnue, --couleur-rose/)
  assert.match(output, /modeles\/accueil\/index\.html:\d+ : valeur inconnue, --espace-15/)
})

test('un élément n’entre dans l’inventaire que si deux Supports s’en servent', () => {
  const design = new Repository()
  design.replace('fiches/inventaire.json', '"supports": ["app", "bon-cadeau"]}', '"supports": ["app"]}')
  const { code, output } = verify(design)
  assert.equal(code, 1)
  assert.match(output, /« Ovale du prix » ne sert qu’à un Support/)

  design.write('fiches/commun/carrousel.md', SHEET)
  assert.match(verify(design).output, /fiches\/commun\/carrousel\.md n’est pas dans l’inventaire/)
})
