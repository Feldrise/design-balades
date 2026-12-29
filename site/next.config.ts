// The documentation site: a static export that GitHub Pages serves. It reads the Fiches, the values and the assets of the
// same commit. `BEL_CHEMIN` is the folder it is served from, `/design-balades` as long as it has no address of its own.
import { join } from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BEL_CHEMIN || undefined,
  turbopack: { root: join(import.meta.dirname, '..') },
  devIndicators: false,
  // The types are checked by `pnpm verifier`.
  typescript: { ignoreBuildErrors: true },
  experimental: { cpus: 4 },
}

export default config
