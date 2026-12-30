// Couvre : outils/commandes/exporter.ts outils/commandes/qr.ts outils/lib/visuel.ts outils/lib/impression.ts composants/visuel.css composants/base.css modeles/affiche modeles/publication modeles/story imprimeurs/ assets/personnages/
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import sharp from 'sharp'
import { Repository, valueOf } from './aide.ts'

const MM = 72 / 25.4

/** The four inks of a page as Ghostscript would print it, one byte each, at 72 dpi: one pixel a point. */
function inks(pdf: string): { width: number; at(x: number, y: number): number[]; darkest: number[] } {
  const pam = execFileSync('gs', ['-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=pamcmyk32', '-r72', '-dUseBleedBox', '-sOutputFile=-', pdf], { maxBuffer: 1 << 28 })
  const head = pam.indexOf('ENDHDR\n') + 'ENDHDR\n'.length
  const width = Number(/WIDTH (\d+)/.exec(pam.toString('latin1', 0, head))?.[1])
  const at = (x: number, y: number) => [...pam.subarray(head + (y * width + x) * 4, head + (y * width + x) * 4 + 4)]
  // The most black of all pixels without any other ink: what pure black gives.
  let darkest = [0, 0, 0, 0]
  for (let i = head; i < pam.length; i += 4) if (pam[i] === 0 && pam[i + 1] === 0 && pam[i + 2] === 0 && (pam[i + 3] ?? 0) > (darkest[3] ?? 0)) darkest = [...pam.subarray(i, i + 4)]
  return { width, at, darkest }
}
const box = (pdf: string, name: string) => /\[([^\]]+)\]/.exec(readFileSync(pdf, 'latin1').split(`/${name}`)[1] ?? '')?.[1]?.trim().split(/\s+/).map(Number) ?? []

describe('exporter', { concurrency: 3 }, () => {
  test('une affiche A3 sort en CMJN, avec son fond perdu, son noir pur et un QR code lu dans le PDF', () => {
    const design = new Repository()
    const { code, output } = design.run('exporter', 'affiche-balade')
    assert.equal(code, 0, output)
    const pdf = join(design.path, 'productions/affiche-balade/affiche-balade.pdf')

    const [left = 0, bottom = 0, right = 0, top = 0] = box(pdf, 'TrimBox')
    assert.ok(Math.abs((right - left) / MM - 297) < 0.1 && Math.abs((top - bottom) / MM - 420) < 0.1, 'coupée en A3')
    const [bleedLeft = 0, , bleedRight = 0] = box(pdf, 'BleedBox')
    assert.ok(Math.abs((bleedRight - bleedLeft) / MM - 301) < 0.1, '2 mm de fond perdu de chaque côté')

    const page = inks(pdf)
    assert.deepEqual(page.darkest, [0, 0, 0, 255])
    // The bird goes through the cut, to the very edge of the bleed.
    assert.ok(page.at(page.width - 2, 900).some((ink) => ink > 40), 'la photo couvre le fond perdu')
    assert.match(output, /QR code lu dans le fichier : https:\/\/balades\.baladeecologique\.com, 4\d mm/)
    assert.match(output, /bergeronnette\.webp : 3\d points par pouce, .*trop petite/)
    assert.match(output, /encre moyenne : \d+ %, seuil 100 %/)
  })

  test('une publication et une story sortent en PNG, à leur taille', async () => {
    const design = new Repository()
    for (const [name, height] of [
      ['publication', 1350],
      ['story', 1920],
    ] as const) {
      const { code, output } = design.run('exporter', name)
      assert.equal(code, 0, output)
      const image = await sharp(join(design.path, `productions/${name}/${name}.png`)).metadata()
      assert.deepEqual([image.format, image.width, image.height, image.space], ['png', 1080, height, 'srgb'])
    }
  })

  test('une nouvelle affiche change seulement son contenu, et un dessin remplace un Croquis', () => {
    const design = new Repository()
    execFileSync('cp', ['-r', 'modeles/affiche-balade', 'productions-essai'], { cwd: design.path })
    execFileSync('sh', ['-c', 'mkdir -p productions && mv productions-essai productions/cerf'], { cwd: design.path })
    const page = 'productions/cerf/index.html'
    design.replace(page, 'L’opéra<br>des oiseaux', 'Le brame<br>du cerf')
    design.replace(page, 'photos/bergeronnette.webp', 'photos/cerf.webp')
    assert.equal(design.run('qr', 'https://balades.baladeecologique.com/balades/7', 'productions/cerf/qr.svg').code, 0)
    design.write('assets/personnages/dos.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 500"><circle cx="160" cy="250" r="140" fill="#fff" stroke="#000" stroke-width="7"/></svg>\n')

    // The code leads elsewhere than what the poster says.
    const wrong = design.run('exporter', 'productions/cerf')
    assert.equal(wrong.code, 1)
    assert.match(wrong.output, /QR code mène à https:\/\/balades\.baladeecologique\.com\/balades\/7/)

    design.replace(page, 'data-qr="https://balades.baladeecologique.com"', 'data-qr="https://balades.baladeecologique.com/balades/7"')
    design.replace(page, '<p class="bel-pratique">balades.baladeecologique.com', '<p class="bel-pratique">balades.baladeecologique.com/<wbr>balades/7')
    const { code, output } = design.run('exporter', 'productions/cerf')
    assert.equal(code, 0, output)
  })

  test('un texte trop petit, hors du cadre ou sur un autre est refusé', () => {
    const design = new Repository()
    design.replace('modeles/affiche-mois/index.html', '<h1 class="bel-titre">Les balades', '<h1 class="bel-titre">Les&nbsp;balades&nbsp;nature')
    design.replace('modeles/affiche-mois/index.html', 'Concoret, avec Val Fortina', '<small style="font-size: 1cqw">Concoret</small>')
    const { code, output } = design.run('exporter', 'affiche-mois')
    assert.equal(code, 1)
    assert.match(output, /« Concoret » : 8,4 points, il en faut 18/)
    assert.match(output, /« Les balades nature[^»]*» sort du cadre/)
  })

  test('un imprimeur a ses réglages : fond perdu, traits de coupe, polices en tracés', () => {
    const design = new Repository()
    const settings = JSON.parse(design.read('imprimeurs/standard.json')) as object
    design.write('imprimeurs/essai.json', JSON.stringify({ ...settings, fondPerdu: 3, traitsDeCoupe: true, polices: 'traces' }))
    const { code, output } = design.run('exporter', 'affiche-balade', '--imprimeur', 'essai')
    assert.equal(code, 0, output)
    const pdf = join(design.path, 'productions/affiche-balade/affiche-balade.pdf')
    const [left = 0, , right = 0] = box(pdf, 'BleedBox')
    assert.ok(Math.abs((right - left) / MM - 303) < 0.1)
    const [mediaLeft = 0, , mediaRight = 0] = box(pdf, 'MediaBox')
    assert.ok((mediaRight - mediaLeft) / MM > 310, 'la place des traits de coupe')
    assert.match(output, /polices : aucune, textes en tracés/)
  })

  test('un autre profil d’imprimeur convertit aussi les aplats, et garde le noir pur', () => {
    // A profile that comes with Ghostscript, which an export needs anyway. It is copied in the throwaway repository only.
    const other = ['/usr/share/color/icc/ghostscript/default_cmyk.icc', ...globSync('/usr/{share,local/share}/ghostscript/**/default_cmyk.icc')].find((path) => existsSync(path))
    assert.ok(other, 'le profil default_cmyk.icc de Ghostscript')
    const design = new Repository()
    copyFileSync(other, join(design.path, 'assets/impression/autre.icc'))
    const settings = JSON.parse(design.read('imprimeurs/standard.json')) as object
    design.write('imprimeurs/autre.json', JSON.stringify({ ...settings, profil: 'assets/impression/autre.icc', condition: 'Autre' }))
    // A flat colour in the corner, where nothing else is printed.
    design.replace('modeles/affiche-balade/index.html', '</body>', '<style>.bel-visuel::after { position: absolute; z-index: 9; top: 0; left: 0; width: 5cqw; height: 5cqw; background: var(--couleur-vert); content: "" }</style></body>')
    const { code, output } = design.run('exporter', 'affiche-balade', '--imprimeur', 'autre')
    assert.equal(code, 0, output)
    const page = inks(join(design.path, 'productions/affiche-balade/affiche-balade.pdf'))

    // What Ghostscript itself makes of our green with that profile.
    const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(valueOf(design, 'vert').slice(at, at + 2), 16) / 255)
    const drawn = execFileSync('gs', ['-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', `--permit-file-read=${other}`, '-sDEVICE=pamcmyk32', '-r72', '-g9x9', '-dRenderIntent=1', '-dBlackPtComp=0', `-sOutputICCProfile=${other}`, '-sOutputFile=-', '-c', `${r} ${g} ${b} setrgbcolor 0 0 9 9 rectfill showpage`])
    const expected = [...drawn.subarray(-4)]
    const seen = page.at(20, 20)
    assert.ok(expected.every((ink, index) => Math.abs(ink - (seen[index] ?? 0)) <= 4), `encres ${seen.join(' ')}, attendues ${expected.join(' ')}`)
    assert.deepEqual(page.darkest, [0, 0, 0, 255])
  })
})
