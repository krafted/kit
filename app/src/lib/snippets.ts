import type { Framework } from './frameworks'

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
  return fw.example
    .split('\n')
    .filter((line) => line.startsWith('import '))
    .join('\n')
}
export function options(numbered: boolean | undefined, wrap: boolean) {
  return {
    theme: 'github-dark',
    themeType: 'dark',
    disableFileHeader: true,
    disableLineNumbers: !numbered,
    unsafeCSS:
      '[data-code] {padding-block:var(--kit-code-top,8px) 8px!important} :host, pre, [data-code], [data-content], [data-content] [data-line-type] { background:transparent !important; } [data-gutter], [data-gutter] [data-line-type] {background:#171717!important} [data-gutter]{z-index:2}',
    overflow: wrap ? 'wrap' : 'scroll',
  } as const
}
export function usage(fw: Framework) {
  if (fw.id === 'lit')
    return 'Composer.Root({ onSubmit },\n  Composer.Box(\n    Composer.Input({ label: "Prompt" }),\n    Composer.Toolbar(Composer.Action({}))\n  )\n)'
  const submit = fw.id === 'vue' ? '@submit.prevent="send"' : 'onSubmit={send}'
  return `<Composer.Root ${submit}>
  <Composer.Box>
    <Composer.Input aria-label="Prompt" />
    <Composer.Toolbar>
      <Composer.Action />
    </Composer.Toolbar>
  </Composer.Box>
</Composer.Root>`
}
