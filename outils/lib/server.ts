// Serves the built site as GitHub Pages does: `/commun/bouton/` gives its `index.html`, an unknown address the 404 page.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
}

/** The file behind an address of the site, or nothing. */
export function fileOf(root: string, address: string): string | undefined {
  const target = join(root, normalize(decodeURIComponent(address)))
  if (!target.startsWith(root)) return undefined
  if (existsSync(target) && statSync(target).isFile()) return target
  const index = join(target, 'index.html')
  return existsSync(index) ? index : undefined
}

/** Without `port`, the system gives a free one. */
export async function serve(root: string, port = 0): Promise<{ origin: string; close: () => void }> {
  const base = process.env.BEL_CHEMIN ?? ''
  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://x').pathname
    const file = path.startsWith(base) ? fileOf(root, path.slice(base.length)) : undefined
    const sent = file ?? join(root, '404.html')
    response.writeHead(file ? 200 : 404, { 'content-type': TYPES[extname(sent)] ?? 'application/octet-stream' })
    createReadStream(sent).pipe(response)
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolve)
  })
  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => {
      server.close()
      server.closeAllConnections()
    },
  }
}
