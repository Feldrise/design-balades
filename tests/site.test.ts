// Couvre : site/ outils/lib/site.ts outils/lib/server.ts outils/lib/sheets.ts outils/controles/site.ts outils/sorties/json.ts composants/
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPoster, Repository } from './aide.ts'

test('le site montre une valeur changée et une Fiche ajoutée, et refuse une image sans texte', () => {
  const design = new Repository({ forSite: true })
  addPoster(design)
  design.replace('fiches/a-venir/16.json', '    "montrer/affiche-balade",\n', '')
  // The green becomes the one of the oval, whose print is known (design-balades#8).
  design.replace('valeurs/balade.tokens.json', '"#0B6D14"', '"#0C7D16"')
  design.write('exemples/montrer/affiche-balade/bon.html', '<img src="../../../assets/photos/cerf.webp" width="100" height="100">\n')
  assert.equal(design.run('generer').code, 0)

  // Served from a folder, as GitHub Pages does while the site has no address of its own.
  process.env.BEL_CHEMIN = '/design-balades'
  const { code, output } = design.run('verifier', '--controles', 'site', '--pages', 'montrer/affiche-balade,modeles/essai,identite/couleurs')
  delete process.env.BEL_CHEMIN

  const page = design.read('site/out/montrer/affiche-balade/index.html')
  assert.match(page, /Personnes et réservations inventées/)
  assert.match(page, /href="\/design-balades\/modeles\/essai\/index\.html"/)
  const colors = design.read('site/out/identite/couleurs/index.html')
  assert.match(colors, /<h3 id="couleur-vert">/)
  assert.equal(colors.match(/<code>#0C7D16<\/code>/g)?.length, 2)
  assert.equal(colors.match(/style="background:#2F8334"/g)?.length, 2)

  assert.equal(code, 1, output)
  assert.match(output, /image-alt[^\n]*\/design-balades\/montrer\/affiche-balade\//)
  // The only fault found: the rest of the site is right.
  assert.equal(output.match(/^ {4}✖/gm)?.length, 1, output)
})
