import { spawn } from 'node:child_process'

/** Runs a command and keeps the end of what it says, enough to understand a failure. */
export function launch([program = '', ...args]: string[], cwd: string, env: NodeJS.ProcessEnv = process.env): Promise<{ code: number; output: string }> {
  return new Promise((resolve) => {
    const child = spawn(program, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let output = ''
    const keep = (chunk: Buffer) => {
      output = (output + chunk.toString()).slice(-12_000)
    }
    child.stdout.on('data', keep)
    child.stderr.on('data', keep)
    child.on('error', (error) => resolve({ code: 1, output: `${program} ne se lance pas : ${error.message}` }))
    child.on('close', (code) => resolve({ code: code ?? 1, output: output.trimEnd() }))
  })
}
