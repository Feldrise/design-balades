// Couvre : morceaux/ modeles/email outils/lib/pieces.ts outils/sorties/morceaux.ts outils/sorties/emails.ts outils/controles/emails.ts assets/email/
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Repository, valueOf } from './aide.ts'

const EMAILS = ['code', 'reservation', 'a-confirmer', 'paiement', 'annulation', 'bon-cadeau']
const mail = (name: string) => `sorties/email/${name}.html`

test('le pied des e-mails, changé une fois, change dans les six', () => {
  const design = new Repository()
  design.replace('morceaux/email-pied.html', 'Une question', 'Un doute')
  const { code, output } = design.run('verifier', '--controles', 'sorties')
  assert.equal(code, 1)
  assert.match(output, /modeles\/email-paiement\/index\.html/)

  assert.equal(design.run('generer').code, 0)
  for (const name of EMAILS) {
    assert.match(design.read(`modeles/email-${name}/index.html`), /Un doute/, name)
    assert.match(design.read(mail(name)), /Un doute/, name)
  }
})

test('un e-mail à reprendre porte la valeur elle-même : une messagerie ne lit ni variable ni feuille de style', () => {
  const design = new Repository()
  design.replace('valeurs/balade.tokens.json', valueOf(design, 'vanille'), '#FFF3C5')
  design.run('generer')
  const page = design.read(mail('reservation'))
  assert.match(page, /background-color: #FFF3C5/)
  assert.match(page, /font-size: 17px/)
  for (const name of EMAILS) assert.doesNotMatch(design.read(mail(name)), /var\(--|<link|<script/, name)
})

test('un e-mail sans texte de remplacement, ou qui n’est complet qu’avec ses images, est refusé', () => {
  const design = new Repository()
  const verify = () => design.run('verifier', '--controles', 'emails')
  const before = verify()
  assert.equal(before.code, 0, before.output)
  assert.match(before.output, /email-reservation : \d+ Ko, images comprises, seuil 250 Ko/)

  design.replace('morceaux/email-entete.html', 'alt="Balade EcoLogique"', '')
  design.run('generer')
  const { code, output } = verify()
  assert.equal(code, 1)
  assert.match(output, /email-code : une image sans texte de remplacement/)
})

test('une balade annulée n’a pas d’image de fête ; les cinq autres ont leur haut menthe', () => {
  const design = new Repository()
  const images = (name: string) => [...design.read(mail(name)).matchAll(/<img src="([^"]+)"/g)].map(([, file]) => file)
  assert.deepEqual(images('annulation'), ['logo.png'])
  for (const name of EMAILS.filter((one) => one !== 'annulation')) assert.equal(images(name).length, 2, name)
})

test('la page où l’on est se voit dans l’en-tête commun', () => {
  const design = new Repository()
  assert.match(design.read('modeles/programme/index.html'), /aria-current="page">Balades<\/a>/)
  assert.doesNotMatch(design.read('modeles/accueil/index.html'), /aria-current="page">Balades<\/a>/)
})
