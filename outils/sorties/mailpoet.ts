// The newsletter in the format of MailPoet, ready to import, its page in the documentation, and its styles alone.
// Mailboxes read no CSS variable: every value is written out.
import { getter, NEWSLETTER, page, readContent, stylesOf, template } from '../lib/newsletter.ts'
import { MENTION, type Output } from '../lib/outputs.ts'

export const output: Output = {
  name: 'MailPoet',
  files(values) {
    const get = getter(values)
    const content = readContent()
    const json = (value: object) => `${JSON.stringify({ mention: MENTION, ...value }, null, 2)}\n`
    return [
      { path: 'sorties/mailpoet/styles.json', content: json(stylesOf(get)) },
      { path: 'sorties/mailpoet/newsletter.json', content: json(template(content, get)) },
      { path: `${NEWSLETTER}/index.html`, content: page(content) },
    ]
  },
}
