import { chromium } from 'playwright'
import { build, type PluginOption } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import solid from 'vite-plugin-solid'
import { mkdir, rm, rmdir, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const frameworks = ['react', 'vue', 'solid', 'lit', 'svelte', 'remix']
const seconds = Number(process.env.FUZZ_SECONDS ?? 30)
if (!Number.isInteger(seconds) || seconds < 1) throw Error('Expected positive integer FUZZ_SECONDS')
const folder = '.tools/bombadil/' + Date.now()
await mkdir(folder, { recursive: true })
function plugins(name: string): PluginOption[] {
  if (name === 'solid') return [solid()]
  if (name === 'svelte') return [svelte({ configFile: false })]
  return []
}
async function compile(name: string) {
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    plugins: plugins(name),
    oxc: { jsx: { runtime: 'automatic', importSource: name === 'remix' ? 'remix/component' : 'react' } },
    build: {
      write: false,
      cssCodeSplit: false,
      rollupOptions: {
        input: {
          gallery: resolve('packages/' + name + '/components/queue/gallery.fixture'),
          workbench: resolve('packages/' + name + '/components/workbench.fixture'),
          exercise: resolve('scripts/browser/exercise.ts'),
        },
        preserveEntrySignatures: 'strict',
        output: { entryFileNames: '[name].js', assetFileNames: '[name][extname]' },
      },
    },
  })
  if (!('output' in result)) throw Error('Expected a single Vite bundle')
  return result.output
}
async function bundle(name: string) {
  const files = new Map<string, Blob>()
  for (const file of await compile(name)) {
    const data = file.type === 'chunk' ? file.code : file.source
    files.set('/' + file.fileName, asset(file.fileName, data))
  }
  files.set('/', new Blob([html], { type: 'text/html' }))
  return files
}

function asset(name: string, data: string | Uint8Array) {
  const part = typeof data === 'string' ? data : new Uint8Array(data)
  return new Blob([part], { type: Bun.file(name).type })
}
const html = await Bun.file('scripts/browser/index.html').text()
function serve(name: string, files: Map<string, Blob>, covered: Set<string>) {
  return Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    routes: {
      '/ready': async (req) => {
        for (const component of (await req.json()) as string[]) covered.add(component)
        return new Response(null, { status: 204 })
      },
      '/failure': async (req) => {
        console.error(name, await req.text())
        return new Response(null, { status: 204 })
      },
    },
    fetch(req) {
      const file = files.get(new URL(req.url).pathname)
      return file ? new Response(file) : new Response(null, { status: 404 })
    },
  })
}
async function components(name: string) {
  const dirs = await readdir('packages/' + name + '/components', { withFileTypes: true })
  return dirs.filter((d) => d.isDirectory()).map((d) => d.name)
}
async function run(name: string) {
  const files = await bundle(name)
  const covered = new Set<string>()
  const server = serve(name, files, covered)
  try {
    const trace = folder + '/' + name
    await mkdir(trace)
    const code = await fuzz(server.url.href, trace)
    const missing = (await components(name)).filter((c) => !covered.has(c))
    if (missing.length) throw Error(name + ' missing ' + missing.join(', ') + '. See ' + trace)
    if (code !== 0) throw Error(name + ' failed. See ' + trace)
    await rm(trace, { recursive: true })
    console.log(name + ' passed (' + covered.size + ' components)')
  } finally {
    await server.stop(true)
  }
}
for (const name of frameworks) {
  console.log('Testing ' + name)
  await run(name).catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
}

if (!process.exitCode) await rmdir(folder)

function fuzz(url: string, trace: string) {
  const log = Bun.file(trace + '/run.log')
  const child = Bun.spawn(
    [
      'node_modules/.bin/bombadil',
      'browser',
      'fuzz',
      url,
      'scripts/browser/workbench.spec.ts',
      '--time-limit-fuzz',
      seconds + 's',
      '--time-limit-run',
      Math.min(seconds, 15) + 's',
      '--headless',
      '--width',
      '1440',
      '--height',
      '1080',
      '--chrome-grant-permissions',
      '',
      '--exit-on-violation',
      '--output-path',
      trace + '/run.bin',
    ],
    { env: { ...process.env, CHROME: chromium.executablePath() }, stdout: log, stderr: 'inherit' },
  )
  return child.exited
}
