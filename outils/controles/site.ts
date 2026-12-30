// The built site, judged as people meet it: its links, then every page in a browser, on a phone and on a large screen.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Browser, type BrowserContext, chromium, type Page } from 'playwright'
import { contrast, hexOf, isLarge, ratioText, thresholdOf } from '../lib/contrast.ts'
import type { Control } from '../lib/controls.ts'
import { filesIn, read } from '../lib/repo.ts'
import { fileOf, serve } from '../lib/server.ts'
import { readModels } from '../lib/sheets.ts'
import { build, OUT } from '../lib/site.ts'
import { readValues } from '../lib/values.ts'

const SCREENS = [
  { name: 'téléphone', width: 390, height: 844 },
  { name: 'grand écran', width: 1280, height: 900 },
]
/** The narrowest screen, 1280 px zoomed to 400 % (WCAG 1.4.10): only for a page read on a phone. */
const NARROW = 320
const AT_ONCE = 4
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
/** What shows a mistake on purpose. */
const WRONG = '.jugement--a-eviter .exemple'

/** Internal links and anchors of the built pages that lead nowhere. */
function deadLinks(pages: string[]): string[] {
  const base = process.env.BEL_CHEMIN ?? ''
  const ids = new Map<string, Set<string>>()
  const idsOf = (file: string) => {
    const known = ids.get(file) ?? new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((match) => match[1] ?? ''))
    ids.set(file, known)
    return known
  }
  return pages.flatMap((page) => {
    const errors: string[] = []
    const content = readFileSync(join(OUT, page), 'utf8')
    for (const [, address = ''] of content.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const { pathname, hash, origin } = new URL(address.replaceAll('&amp;', '&'), `http://site${base}/${page}`)
      if (origin !== 'http://site') continue
      const file = pathname.startsWith(base) ? fileOf(OUT, pathname.slice(base.length)) : undefined
      if (!file) errors.push(`${page} : lien mort, ${address}`)
      else if (hash && file.endsWith('.html') && !idsOf(file).has(decodeURIComponent(hash.slice(1)))) errors.push(`${page} : ancre absente, ${address}`)
    }
    return errors
  })
}

interface AxeResult {
  violations: { id: string; help: string; nodes: { target: string[] }[] }[]
}

async function violations(page: Page): Promise<string[]> {
  const found = await page.evaluate(
    ([tags, wrong]) => {
      const { axe } = window as unknown as { axe: { run(context: object, options: object): Promise<AxeResult> } }
      return axe.run({ exclude: [[wrong]] }, { runOnly: tags, iframes: false })
    },
    [WCAG, WRONG] as const,
  )
  return found.violations.map((violation) => `${violation.id}, ${violation.help} : ${violation.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' ; ')}`)
}

/** What axe does not measure: a page wider than the screen, and what is too small for a finger. */
const measured = (page: Page) =>
  page.evaluate(() => {
    const errors: string[] = []
    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth) errors.push(`déborde de ${root.scrollWidth - root.clientWidth} px en largeur`)
    /** A link among the words of its line has the height of that line, which WCAG allows. Alone on it, or in a row of links, it has not. */
    const inSentence = (element: HTMLElement) => {
      if (getComputedStyle(element).display !== 'inline') return false
      let block = element.parentElement
      while (block?.parentElement && getComputedStyle(block).display === 'inline') block = block.parentElement
      if (!block) return false
      // The words between two line breaks, without those of the links and buttons.
      let words = ''
      let here = false
      const nodes = document.createTreeWalker(block, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
      while (nodes.nextNode()) {
        const node = nodes.currentNode
        if (node === element) here = true
        else if (node.nodeName === 'BR') {
          if (here) break
          words = ''
        } else if (node.nodeType === Node.TEXT_NODE && !node.parentElement?.closest('a, button')) words += node.nodeValue
      }
      return /\p{L}/u.test(words)
    }
    /** What answers to the finger: for a checkbox, the label around it, and only its own. A field, a link or a button counts alone. */
    const zoneOf = (element: HTMLElement) => {
      const label = element.matches('input[type="checkbox"], input[type="radio"]') ? element.closest('label') : null
      return label?.control === element ? label : element
    }
    for (const element of document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary')) {
      if (element.closest('[inert]') || !element.checkVisibility() || inSentence(element)) continue
      const box = zoneOf(element).getBoundingClientRect()
      // A link stretched over its row by an `::after` is touched on the whole row.
      const after = getComputedStyle(element, '::after')
      const stretched = after.content !== 'none' && after.position === 'absolute' && after.pointerEvents !== 'none'
      const width = Math.max(box.width, stretched ? Number.parseFloat(after.width) || 0 : 0)
      const height = Math.max(box.height, stretched ? Number.parseFloat(after.height) || 0 : 0)
      if (width < 43.5 || height < 43.5) errors.push(`zone à toucher de ${Math.round(width)} × ${Math.round(height)} px : ${element.textContent?.trim().slice(0, 40) || element.tagName}`)
    }
    return errors
  })

/** In a grid of Paysages, one compares along a line: each information is as high as the same one of the card beside. */
const misaligned = (page: Page) =>
  page.evaluate((wrong) => {
    const parts = ['quand', 'titre', 'ou > .bel-pratique', 'ou > p:not(.bel-pratique, .bel-paysage__aussi)', 'aussi', 'combien'].map((part) => `.bel-paysage__${part}`)
    const topOf = (element: Element) => element.getBoundingClientRect().top
    const said = (element: Element) => element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 40)
    return [...document.querySelectorAll('.bel-paysage')].flatMap((card) => {
      const before = card.previousElementSibling
      if (!before || Math.abs(topOf(before) - topOf(card)) > 1 || card.closest(wrong)) return []
      return parts.flatMap((part) => {
        const [there, here] = [before.querySelector(part), card.querySelector(part)]
        return there && here && Math.abs(topOf(there) - topOf(here)) > 1 ? [`cartes voisines : « ${said(here)} » n’est pas à la hauteur de « ${said(there)} »`] : []
      })
    })
  }, WRONG)

/** With a larger text or on the narrowest screen: a page wider than the screen, and words that leave their box or are cut by it. */
const cut = (page: Page) =>
  page.evaluate((wrong) => {
    const errors: string[] = []
    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth) errors.push(`déborde de ${root.scrollWidth - root.clientWidth} px`)
    const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (nodes.nextNode()) {
      const text = nodes.currentNode
      const parent = text.parentElement
      if (!parent || !text.nodeValue?.trim() || !parent.checkVisibility() || parent.closest(`[inert], script, style, ${wrong}`)) continue
      const range = document.createRange()
      range.selectNodeContents(text)
      const words = range.getBoundingClientRect()
      const said = text.nodeValue.trim().slice(0, 40)
      let box: HTMLElement | null = parent
      while (box && /^(inline|contents)$/.test(getComputedStyle(box).display)) box = box.parentElement
      let nearest = true
      for (; box && box !== document.body; box = box.parentElement) {
        const place = box.getBoundingClientRect()
        // Text for a screen reader only, in a box of one pixel.
        if (place.width <= 1 || place.height <= 1) break
        const { overflowX, overflowY } = getComputedStyle(box)
        // What scrolls can be read to its end.
        if (/auto|scroll/.test(overflowX + overflowY)) break
        const outside = Math.max(place.left - words.left, words.right - place.right)
        if (nearest && outside > 1) {
          errors.push(`« ${said} » sort de sa place de ${Math.round(outside)} px`)
          break
        }
        // The line of a large title is taller than its letters: only a real cut counts.
        const under = Math.max(place.top - words.top, words.bottom - place.bottom)
        if ((overflowX !== 'visible' && outside > 1) || (overflowY !== 'visible' && under > words.height / 4)) {
          errors.push(`« ${said} » est coupé`)
          break
        }
        nearest = false
      }
    }
    return errors
  }, WRONG)

/** A date, an hour or a price written in words. A place cannot be told from other words: only one marked `bel-pratique` is judged. */
const PRACTICAL = String.raw`\b\d{1,2}(er)?\s(janv|févr|mars|avril|mai|juin|juil|août|sept|oct|nov|déc)|\b\d{1,2}\s?h(\s?\d\d)?\b|\d\s?€`
/** The oval, whose price is written again in ink; a choice to press, which is no text; the day an article was published. */
const NOT_PRACTICAL = `.bel-ovale, [aria-pressed], time, ${WRONG}`

/** The practical information that is not dark enough: axe only knows the threshold of ordinary text. */
async function tooPale(page: Page): Promise<string[]> {
  const written = await page.evaluate(
    ([practical, not]) => {
      const pattern = new RegExp(practical, 'i')
      const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      const found: { text: string; color: string; background: string; size: number; bold: boolean }[] = []
      while (nodes.nextNode()) {
        const element = nodes.currentNode.parentElement
        const text = nodes.currentNode.nodeValue?.replace(/\s+/g, ' ').trim() ?? ''
        if (!element || !text || !(pattern.test(text) || element.closest('.bel-pratique')) || element.closest(`script, style, ${not}`) || !element.checkVisibility()) continue
        let background = 'rgb(255, 255, 255)'
        for (let at: Element | null = element; at; at = at.parentElement) {
          const color = getComputedStyle(at).backgroundColor
          if (color === 'rgba(0, 0, 0, 0)') continue
          background = color
          break
        }
        const style = getComputedStyle(element)
        found.push({ text, color: style.color, background, size: Number.parseFloat(style.fontSize), bold: Number(style.fontWeight) >= 700 })
      }
      return found
    },
    [PRACTICAL, NOT_PRACTICAL] as const,
  )
  return written.flatMap(({ text, color, background, size, bold }) => {
    const ratio = contrast(hexOf(color), hexOf(background))
    const needed = thresholdOf({ large: isLarge(size, bold), practical: true })
    return ratio < needed ? [`info pratique « ${text.slice(0, 40)} » : contraste de ${ratioText(ratio)}, il en faut ${String(needed).replace('.', ',')}`] : []
  })
}

/** In the header, the keyboard goes as the eye reads: line by line, from left to right. */
const readingOrder = (page: Page) =>
  page.evaluate(() => {
    const stops = [...document.querySelectorAll<HTMLElement>('header :is(a[href], button, input, summary)')].filter((element) => element.checkVisibility() && !element.closest('[inert]'))
    return stops.slice(1).flatMap((element, index) => {
      const [before, here] = [stops[index]!.getBoundingClientRect(), element.getBoundingClientRect()]
      const back = here.bottom <= before.top || (here.top < before.bottom && here.right <= before.left)
      return back ? [`au clavier, l’en-tête ne suit pas l’ordre de lecture : ${element.textContent?.trim() || element.getAttribute('aria-label') || element.tagName}`] : []
    })
  })

/** The menu of a phone opens, and Escape closes it. */
async function menuCloses(page: Page): Promise<string[]> {
  const menu = page.locator('header details:has(nav)')
  if ((await menu.count()) === 0 || !(await menu.first().isVisible())) return []
  const isOpen = () => menu.first().evaluate((details: HTMLDetailsElement) => details.open)
  await menu.first().locator('summary').focus()
  await page.keyboard.press('Enter')
  if (!(await isOpen())) return ['au clavier, le menu ne s’ouvre pas']
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  if (await isOpen()) return ['au clavier, Échap ne ferme pas le menu']
  const back = await page.evaluate(() => document.activeElement?.tagName === 'SUMMARY')
  return back ? [] : ['au clavier, Échap ferme le menu sans revenir à son bouton']
}

interface Visit {
  address: string
  screens: { name: string; width: number; height: number }[]
}

/** One page on each of its screens, and what it weighs. */
async function judge(context: BrowserContext, origin: string, { address, screens }: Visit): Promise<{ errors: string[]; bytes: number }> {
  const page = await context.newPage()
  let bytes = 0
  const errors: string[] = []
  page.on('response', async (response) => {
    bytes += Number((await response.body().catch(() => Buffer.alloc(0))).length)
    if (response.status() >= 400) errors.push(`fichier absent, ${new URL(response.url()).pathname}`)
  })
  // A page without its styles is judged wrong everywhere: say why. Containers that start on this machine can cut a request.
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText ?? ''
    if (reason !== 'net::ERR_ABORTED') errors.push(`fichier non reçu, à relancer (${reason})`)
  })
  page.on('pageerror', (error) => errors.push(`erreur JavaScript, ${error.message}`))
  const onScreens = new Map<string, string[]>()
  for (const [index, { name, ...size }] of screens.entries()) {
    await page.setViewportSize(size)
    if (index === 0) {
      await page.goto(origin + address, { waitUntil: 'load' })
      await page.addScriptTag({ content: read('node_modules/axe-core/axe.min.js') })
    }
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    // At the end of the page, where a bar that sticks to the bottom hides nothing: axe takes what it covers for a small target.
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    for (const error of new Set([...(await violations(page)), ...(await measured(page)), ...(await misaligned(page)), ...(await tooPale(page)), ...(await readingOrder(page)), ...(await menuCloses(page))])) onScreens.set(error, [...(onScreens.get(error) ?? []), name])
  }
  const phone = screens.find(({ width }) => width < 600)
  if (phone) {
    await page.setViewportSize({ width: NARROW, height: phone.height })
    for (const error of new Set(await cut(page))) errors.push(`à ${NARROW} px, ${error}`)
  }
  // Text twice as large, as a browser setting gives it, on every screen: a phone is where the room runs out.
  await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
  for (const { name, ...size } of screens) {
    await page.setViewportSize(size)
    for (const error of new Set(await cut(page))) onScreens.set(`texte à 200 %, ${error}`, [...(onScreens.get(`texte à 200 %, ${error}`) ?? []), name])
  }
  // The screen is only told when it matters.
  for (const [error, names] of onScreens) errors.push(names.length === screens.length ? error : `${error} (${names.join(', ')})`)
  await page.close()
  return { errors, bytes }
}

/** The same fault on every page is told once. */
function gathered(faults: Map<string, string[]>): string[] {
  return [...faults].map(([error, addresses]) => `${error} : ${addresses.slice(0, 3).join(', ')}${addresses.length > 3 ? ` et ${addresses.length - 3} autres pages` : ''}`).sort()
}

/** The whole way without a mouse: skip to the content, search, open a result, open the menu of a phone. */
async function keyboard(browser: Browser, origin: string, base: string): Promise<string[]> {
  const errors: string[] = []
  const page = await browser.newPage({ viewport: SCREENS[0] })
  page.setDefaultTimeout(5000)
  const step = async (what: string, act: () => Promise<boolean>) => {
    if (!(await act().catch(() => false))) errors.push(`au clavier : ${what}`)
  }
  const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '')
  await page.goto(`${origin}${base}/`)
  await step('le premier arrêt est « Aller au contenu », visible', async () => {
    await page.keyboard.press('Tab')
    const box = await page.locator('.evitement').boundingBox()
    return (await focused()) === 'Aller au contenu' && box !== null && box.y >= 0
  })
  await step('le focus se voit', async () => {
    await page.keyboard.press('Tab')
    return page.evaluate(() => getComputedStyle(document.activeElement as Element).outlineStyle !== 'none')
  })
  await step('le menu s’ouvre et mène à une partie', async () => {
    const menu = page.locator('.entete__menu summary')
    await menu.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    return (await focused()) === 'L’identité'
  })
  await step('la recherche « ovale » trouve sa Fiche, et Entrée l’ouvre', async () => {
    await page.getByRole('searchbox').focus()
    await page.keyboard.type('ovale')
    // The page of that name comes first.
    const result = page.locator('.recherche__resultats a').first()
    await result.waitFor()
    await result.focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(`**${base}/commun/ovale-du-prix/`)
    return true
  })
  await page.close()
  return errors
}

export const control: Control = {
  name: 'site',
  summary: 'le site se construit ; liens, accessibilité, clavier, recherche, téléphone et poids',
  of: 'dépôt',
  fullOnly: true,
  heavy: true,
  async run({ pages: wanted }) {
    await build()
    const pages = filesIn('site/out')
      .map((path) => path.slice('site/out/'.length))
      .filter((path) => path.endsWith('index.html') && !/^(_not-found|404)\//.test(path))
    const errors = deadLinks(pages)
    const base = process.env.BEL_CHEMIN ?? ''
    const { origin, close } = await serve(OUT)
    const browser = await chromium.launch()
    try {
      const models = new Map(readModels().models.map((model) => [model.path, model]))
      const visited = pages.filter((page) => wanted.length === 0 || wanted.includes(page.replace(/\/index\.html$/, '')))
      if (visited.length < wanted.length) errors.push(`page inconnue parmi ${wanted.join(', ')}`)
      const visits = visited.map((page): Visit => {
        const model = models.get(page)
        const own = model && { name: 'Modèle', width: model.largeur, height: model.hauteur }
        return { address: `${base}/${page.replace(/index\.html$/, '')}`, screens: own ? [...(model.telephone ? SCREENS.slice(0, 1) : []), own] : SCREENS }
      })
      const weights = new Map<string, number>()
      const faults = new Map<string, string[]>()
      const queue = [...visits]
      const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'fr-FR' })
      const visitAll = async () => {
        for (let visit = queue.shift(); visit; visit = queue.shift()) {
          const { errors: found, bytes } = await judge(context, origin, visit)
          for (const error of new Set(found)) faults.set(error, [...(faults.get(error) ?? []), visit.address])
          weights.set(visit.address, bytes)
        }
      }
      const [byKeyboard] = await Promise.all([keyboard(browser, origin, base), ...Array.from({ length: AT_ONCE }, visitAll)])
      errors.push(...gathered(faults), ...byKeyboard)
      const limit = readValues().values.find((value) => value.name === 'seuil-vitrine')
      const heaviest = [...weights].sort((a, b) => b[1] - a[1]).slice(0, 3)
      return {
        errors,
        notes: [
          `${visited.length} pages visitées sur ${pages.length}, sur un téléphone et sur un grand écran`,
          `les plus lourdes, sans compression : ${heaviest.map(([address, bytes]) => `${address} ${Math.round(bytes / 1000)} Ko`).join(', ')}${limit?.type === 'number' ? ` (seuil d’une page web : ${limit.value} Ko)` : ''}`,
        ],
      }
    } finally {
      await browser.close()
      close()
    }
  },
}
