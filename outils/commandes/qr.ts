import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderSVG } from 'uqr'
import type { CommandLine } from '../bel.ts'
import { Refusal } from '../lib/repo.ts'

export const command: CommandLine = {
  summary: 'écrit un QR code : pnpm bel qr https://balades.baladeecologique.com productions/ma-balade/qr.svg',
  async run([address = '', file = '']) {
    if (!/^https:\/\/\S+$/.test(address) || !file.endsWith('.svg')) throw new Refusal('Donner une adresse en https:// puis un fichier .svg : pnpm bel qr https://balades.baladeecologique.com productions/ma-balade/qr.svg')
    // The white margin of four modules belongs to the code: a reader needs it to find its corners.
    writeFileSync(resolve(process.env.INIT_CWD ?? process.cwd(), file), `${renderSVG(address, { ecc: 'M', border: 4, blackColor: 'black', whiteColor: 'white' })}\n`)
    console.log(`écrit : ${file}, vers ${address}`)
    return true
  },
}
