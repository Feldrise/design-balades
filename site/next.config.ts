// The documentation site: a static export that GitHub Pages serves. It reads the Fiches, the values and the assets of the
// same commit. `BEL_CHEMIN` is the folder it is served from, `/design-balades` as long as it has no address of its own.
import { realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BEL_CHEMIN || undefined,
  // Where the packages really are: a copy made for a test borrows those of the repository around it.
  turbopack: { root: dirname(realpathSync(join(import.meta.dirname, '../node_modules'))) },
  devIndicators: false,
  // Our AGENTS.md is at the root: Next would write its own here.
  agentRules: false,
  // The types are checked by `pnpm verifier`.
  typescript: { ignoreBuildErrors: true },
  experimental: { cpus: 4 },
}

export default config
