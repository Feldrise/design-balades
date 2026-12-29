// The styles of a MailPoet newsletter, in the names of its own file format: the global styles, and those of a new button and
// of a new divider. Mailboxes read no CSS variable: every value is written out.
import { MENTION, type Output } from '../lib/outputs.ts'
import { Refusal } from '../lib/repo.ts'

export const output: Output = {
  name: 'MailPoet',
  files(values) {
    const known = new Map(values.map((value) => [value.name, value]))
    /** MailPoet asks for one family of its own list and adds the fallbacks itself; its text sizes are in px. */
    const get = (name: string) => {
      const value = known.get(name)
      if (!value) throw new Refusal(`MailPoet a besoin de la valeur « ${name} ».`)
      if (value.type === 'color') return value.hex
      return value.type === 'fontFamily' ? value.families[0] : `${value.value}${value.unit}`
    }
    const color = (name: string) => get(`couleur-${name}`)
    const fontFamily = get('police-texte')
    const title = (size: string) => ({ fontColor: color('encre'), fontFamily, fontSize: get(size), lineHeight: '1.2' })
    const styles = {
      globalStyles: {
        text: { fontColor: color('encre'), fontFamily, fontSize: get('texte-16'), lineHeight: '1.6' },
        h1: title('texte-35'),
        h2: title('texte-26'),
        h3: title('texte-20'),
        link: { fontColor: color('vert'), textDecoration: 'underline' },
        wrapper: { backgroundColor: color('surface') },
        body: { backgroundColor: color('fond') },
      },
      blockDefaults: {
        button: {
          styles: {
            block: {
              backgroundColor: color('jaune'),
              borderColor: color('encre'),
              borderWidth: '2px',
              borderRadius: get('coin-bouton'),
              borderStyle: 'solid',
              width: '240px',
              lineHeight: '48px',
              fontColor: color('encre'),
              fontFamily,
              fontSize: get('texte-17'),
              fontWeight: 'bold',
              textAlign: 'left',
            },
          },
        },
        divider: {
          styles: { block: { backgroundColor: 'transparent', padding: get('espace-16'), borderStyle: 'solid', borderWidth: '1px', borderColor: color('filet') } },
        },
      },
    }
    return [{ path: 'sorties/mailpoet/styles.json', content: `${JSON.stringify({ mention: MENTION, ...styles }, null, 2)}\n` }]
  },
}
