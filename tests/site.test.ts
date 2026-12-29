// Couvre : site/ outils/lib/site.ts outils/lib/server.ts outils/lib/sheets.ts outils/controles/site.ts outils/sorties/json.ts composants/
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPoster, Repository } from './aide.ts'

test('le site montre une valeur changée et une Fiche ajoutée, et refuse une image sans texte', () => {
  const design = new Repository({ forSite: true })
  addPoster(design)
  // The green becomes the one of the oval, whose print is known (design-balades#8).
  design.replace('valeurs/balade.tokens.json', '"#0B6D14"', '"#0C7D16"')
  design.write('exemples/montrer/flyer/bon.html', '<img src="../../../assets/photos/cerf.webp" width="100" height="100">\n')
  assert.equal(design.run('generer').code, 0)

  // Served from a folder, as GitHub Pages does while the site has no address of its own.
  process.env.BEL_CHEMIN = '/design-balades'
  const { code, output } = design.run('verifier', '--controles', 'site', '--pages', 'montrer/flyer,modeles/essai,identite/couleurs')
  delete process.env.BEL_CHEMIN

  const page = design.read('site/out/montrer/flyer/index.html')
  assert.match(page, /Personnes et réservations inventées/)
  assert.match(page, /href="\/design-balades\/modeles\/essai\/index\.html"/)
  const colors = design.read('site/out/identite/couleurs/index.html')
  assert.match(colors, /<h3 id="couleur-vert">/)
  assert.equal(colors.match(/<code>#0C7D16<\/code>/g)?.length, 2)
  assert.equal(colors.match(/style="background:#2F8334"/g)?.length, 2)

  assert.equal(code, 1, output)
  assert.match(output, /image-alt[^\n]*\/design-balades\/montrer\/flyer\//)
  // The only fault found: the rest of the site is right.
  assert.equal(output.match(/^ {4}✖/gm)?.length, 1, output)
})

test('une zone à toucher trop petite est refusée, un lien dans sa phrase et un lien étendu à sa rangée sont admis', () => {
  const design = new Repository({ forSite: true })
  addPoster(design)
  const small = [
    '<p><a href="#s">Lien seul</a></p>',
    '<p>Une phrase.<br><a href="#s">Lien après une ligne</a></p>',
    '<p><a href="#s">Lien en rang</a> · <a href="#s">Lien voisin</a></p>',
    // The label is large, but it is not what the link or the field shows.
    '<div><label style="display: block; padding: 40px">Accord <a href="#s" style="display: inline-block">Lien dans un label</a></label></div>',
    '<label style="display: block; padding: 40px">Nom<input type="text" placeholder="Champ bas" style="height: 20px"></label>',
    '<label><input type="checkbox">Case basse</label>',
    '<button type="button" style="height: 30px; padding: 0 40px">Bouton bas</button>',
    '<select aria-label="Liste basse" style="height: 30px"><option>Liste basse</option></select>',
  ]
  const fine = [
    '<p>Écrire à <a href="#s">notre adresse</a>.</p>',
    '<label style="display: inline-flex; align-items: center; min-height: 44px"><input type="checkbox">Case haute</label>',
    '<div class="rangee" style="position: relative; padding: 20px"><a href="#s">Lien étendu</a></div>',
  ]
  design.replace('modeles/essai/index.html', '</head>', '<style>.rangee a::after { position: absolute; inset: 0; content: "" }</style></head>')
  design.replace('modeles/essai/index.html', '</h1>', `</h1><div id="s">${[...small, ...fine].join('\n')}</div>`)
  assert.equal(design.run('generer').code, 0)

  const { code, output } = design.run('verifier', '--controles', 'site', '--pages', 'modeles/essai')
  assert.equal(code, 1, output)
  for (const name of ['Lien seul', 'Lien après une ligne', 'Lien en rang', 'Lien voisin', 'Lien dans un label', 'INPUT', 'Bouton bas', 'Liste basse']) assert.match(output, new RegExp(`zone à toucher de [^\\n]* : ${name}`), output)
  assert.equal(output.match(/: INPUT/g)?.length, 2, output)
  assert.doesNotMatch(output, /px : (notre adresse|Case haute|Lien étendu)/)
})

test('sur un téléphone, un texte à 200 % coupé, un menu qu’Échap ne ferme pas et un ordre du clavier inversé sont refusés', () => {
  const design = new Repository({ forSite: true })
  addPoster(design)
  design.replace('modeles/essai/modele.json', '"hauteur": 420', '"hauteur": 420, "telephone": 844')
  design.replace(
    'modeles/essai/index.html',
    '<h1>Les oiseaux</h1>',
    `<header style="display: flex; flex-direction: row-reverse; justify-content: space-between"><details><summary style="min-width: 48px; min-height: 48px">Menu</summary><nav><a href="#s" style="display: block; padding: 20px">Balades</a></nav></details><a href="#s" style="padding: 20px">Accueil</a></header>
    <h1 id="s">Les oiseaux</h1>
    <p style="width: 130px">Réservations</p>
    <p style="height: 24px; overflow: hidden">Deux mots</p>
    <p style="width: 150px">Balades</p>
    <p style="width: 40px; overflow-x: auto" tabindex="0">Défilement</p>`,
  )
  assert.equal(design.run('generer').code, 0)

  const { code, output } = design.run('verifier', '--controles', 'site', '--pages', 'modeles/essai')
  assert.equal(code, 1, output)
  assert.match(output, /texte à 200 %, « Réservations » sort de sa place/)
  assert.match(output, /texte à 200 %, « Deux mots » est coupé/)
  assert.match(output, /Échap ne ferme pas le menu/)
  assert.match(output, /l’en-tête ne suit pas l’ordre de lecture : Accueil/)
  assert.doesNotMatch(output, /« (Balades|Défilement) »/)
})
