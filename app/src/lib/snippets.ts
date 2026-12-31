import type { Framework } from './frameworks'

export function exampleFilename(component: string, fw?: Framework) {
  if (!fw || fw.id === 'lit') return component + '-example.ts'
  const name = component
    .split('-')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join('')
  return name + 'Example.' + fw.extension
}

export const managers = [
  { name: 'pnpm', runner: 'pnpm dlx', install: 'pnpm add' },
  { name: 'npm', runner: 'npx', install: 'npm install' },
  { name: 'yarn', runner: 'yarn dlx', install: 'yarn add' },
  { name: 'bun', runner: 'bunx', install: 'bun add' },
]
export function installCommand(fw: Framework, component = 'composer') {
  return `bunx shadcn@latest add https://kit.krafted.dev/r/${component}-${fw.id}.json`
}
export function imports(fw: Framework) {
  if (fw.id === 'svelte') return fw.example.split('</script>')[0] + '</script>'
  const source = fw.example
    .split('\n')
    .filter((line) => line.startsWith('import '))
    .join('\n')
  return fw.id === 'vue' ? vueScript(source) : source
}
export function options(numbered: boolean | undefined, wrap: boolean, themeType: 'light' | 'dark' = 'dark') {
  return {
    theme: { light: 'github-light', dark: 'one-dark-pro' },
    themeType,
    disableFileHeader: true,
    disableLineNumbers: !numbered,
    unsafeCSS:
      '[data-code] {padding-block:var(--kit-code-top,8px) 8px!important} :host, pre, [data-code], [data-content], [data-content] [data-line-type] { background:transparent !important; } [data-gutter], [data-gutter] [data-line-type] {background:var(--code-bg,#171717)!important} [data-gutter]{z-index:2}',
    overflow: wrap ? 'wrap' : 'scroll',
  } as const
}
export function usage(fw: Framework) {
  if (fw.id === 'remix') return fw.example.slice(fw.example.indexOf('export function'))
  if (fw.id === 'svelte') return fw.example.split('</script>')[1].trim()
  return markup(fw)
}
function markup(fw: Framework) {
  if (fw.id === 'lit') return fw.example.slice(fw.example.indexOf('class ChatComposer'))
  return composerMarkup(fw)
}
function composerMarkup(fw: Framework) {
  const submit = fw.id === 'vue' ? '@submit.prevent="send"' : 'onSubmit={send}'
  const source = `<Composer.Root ${submit}>
  <Composer.Box>
    <Composer.Input aria-label="Prompt" />
    <Composer.Toolbar>
      <Composer.Action />
    </Composer.Toolbar>
  </Composer.Box>
</Composer.Root>`
  return fw.id === 'vue' ? vueTemplate(source) : source
}

export function vueScript(source: string) {
  return ['<script setup lang="ts">', source, '</script>'].join('\n')
}
export function vueTemplate(source: string) {
  return ['<template>', ...source.split('\n').map((line) => '  ' + line), '</template>'].join('\n')
}

// Lit templates contain HTML, CSS and TypeScript expressions inside a tagged string.
export function snippetFile(name: string, contents: string) {
  const tagged = name.endsWith('.ts') && /\b(?:html|css)`/.test(contents)
  return { name, contents, lang: tagged ? ('ts-tags' as const) : undefined }
}
