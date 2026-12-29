// The values in the shape of a `theme.json`, which the WordPress extension hands to the site and to the default editor.
import { MENTION, type Output } from '../lib/outputs.ts'
import { isColor } from '../lib/values.ts'
import { css } from './css.ts'

export const output: Output = {
  name: 'WordPress',
  files(values) {
    const family = (name: string) => values.filter((value) => value.family === name)
    const settings = {
      color: { palette: values.filter(isColor).map((color) => ({ slug: color.name, name: color.label, color: color.hex })) },
      typography: {
        fontFamilies: family('police').map((font) => ({ slug: font.name, name: font.type === 'fontFamily' ? (font.families[0] ?? '') : font.label, fontFamily: css(font) })),
        // The smallest is for the tables of the Espace guide only.
        fontSizes: family('texte')
          .filter((size) => size.key !== '13')
          .map((size) => ({ slug: size.name, name: size.label, size: css(size) })),
      },
      spacing: { spacingSizes: family('espace').map((space) => ({ slug: space.name, name: space.label, size: css(space) })) },
      layout: { contentSize: css(values.find((value) => value.name === 'page-largeur')!) },
    }
    return [{ path: 'sorties/wordpress/reglages.json', content: `${JSON.stringify({ mention: MENTION, version: 2, settings }, null, 2)}\n` }]
  },
}
