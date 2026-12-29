// What becomes of a colour on paper: its CMYK in a profile, FOGRA39 (coated paper) by default, and that CMYK seen again on a screen. Relative
// colorimetric, without black point compensation, the settings of the values decided in design-balades#8.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { INTENT_RELATIVE_COLORIMETRIC, instantiate, TYPE_CMYK_8, TYPE_RGB_8 } from 'lcms-wasm'
import { channels } from './contrast.ts'
import { ROOT } from './repo.ts'

/** The profile of the values. A printer may have another one. */
export const PROFILE = 'assets/impression/FOGRA39L_coated.icc'

export interface Print {
  /** Cyan, magenta, yellow, black, in percent. */
  cmyk: [number, number, number, number]
  /** What the paper gives, as a screen colour. */
  hex: string
}

/** One a profile: reading it takes longer than converting. */
const converters = new Map<string, Promise<(hex: string) => Print>>()

async function load(profile: string) {
  const lcms = await instantiate()
  const file = new Uint8Array(readFileSync(join(ROOT, profile)))
  const paper = lcms.cmsOpenProfileFromMem(file, file.length)
  const screen = lcms.cmsCreate_sRGBProfile()
  const toPaper = lcms.cmsCreateTransform(screen, TYPE_RGB_8, paper, TYPE_CMYK_8, INTENT_RELATIVE_COLORIMETRIC, 0)
  const toScreen = lcms.cmsCreateTransform(paper, TYPE_CMYK_8, screen, TYPE_RGB_8, INTENT_RELATIVE_COLORIMETRIC, 0)
  return (hex: string): Print => {
    const ink = lcms.cmsDoTransform(toPaper, Uint8Array.from(channels(hex)), 1)
    const seen = lcms.cmsDoTransform(toScreen, ink, 1)
    return {
      cmyk: [...ink].map((value) => Math.round((value * 100) / 255)) as Print['cmyk'],
      hex: `#${Buffer.from(seen).toString('hex').toUpperCase()}`,
    }
  }
}

export async function printed(hex: string, profile = PROFILE): Promise<Print> {
  const converter = converters.get(profile) ?? load(profile)
  converters.set(profile, converter)
  return (await converter)(hex)
}
