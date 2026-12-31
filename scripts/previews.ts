import { build, type PluginOption } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import solid from 'vite-plugin-solid'
import { resolve } from 'node:path'

// Compile each JSX dialect separately from the React docs. Vite fingerprints
// the resulting modules as assets and the page loads only the chosen runtime.
function plugins(name: string): PluginOption[] {
  if (name === 'solid') return [solid()]
  if (name === 'svelte') return [svelte({ configFile: false })]
  return []
}
async function compile(name: string) {
  const bundle = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    plugins: plugins(name),
    resolve: { alias: { '@kit/native': '@kit/' + name, '@kit/react': '@kit/' + name } },
    oxc: { jsx: { runtime: 'automatic', importSource: 'remix/component' } },
    build: {
      write: false,
      cssCodeSplit: false,
      rollupOptions: {
        input: resolve('app/previews/' + name + '.js'),
        preserveEntrySignatures: 'strict',
        output: { codeSplitting: false },
      },
    },
  })
  if (!('output' in bundle)) throw Error('Expected a preview bundle')
  const chunks = bundle.output.filter((file) => file.type === 'chunk')
  if (chunks.length !== 1) throw Error('Expected one module for ' + name)
  // The docs already import the same core styles through the React examples.
  await Bun.write('app/generated/previews/' + name + '.js', chunks[0].code)
}
for (const name of ['vue', 'solid', 'svelte', 'lit', 'remix']) await compile(name)
