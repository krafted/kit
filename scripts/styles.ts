import { transformFileSync } from '@babel/core'
import stylex, { type Rule } from '@stylexjs/babel-plugin'

for (const component of [
  'field',
  'badge',
  'kbd',
  'glass',
  'questionnaire',
  'queue',
  'lightbox',
  'highlight',
  'slider',
  'toggle',
  'suggestion-menu',
  'accordion',
  'dialog',
  'toolbar',
  'popover',
  'tooltip',
  'segmented-control',
  'command',
  'button',
  'menu',
  'truncate',
  'turn-trail',
  'selection-group',
  'crossfade',
  'shimmer',
  'table',
  'tabs',
]) {
  const prefix = 'packages/core/components/' + component + '/' + component
  const result = transformFileSync(prefix + '.stylex.ts', {
    plugins: [[stylex, { dev: false, runtimeInjection: false }]],
    configFile: false,
    babelrc: false,
  })!
  const { stylex: rules } = result.metadata as unknown as { stylex: Rule[] }
  const code = result.code!.replace(/^import .*?@stylexjs\/stylex['"];?\s*/, '')
  if (code.includes('stylex.')) throw new Error('Expected static StyleX output for ' + component)
  const header = '/* Generated from ' + component + '.stylex.ts by bun styles */\n'
  await Bun.write(prefix + '.gen.ts', header + code + '\n')
  const css = Bun.file(prefix + '.css')
  const extra = (await css.exists()) ? await css.text() : ''
  await Bun.write(prefix + '.gen.css', header + extra + stylex.processStylexRules(rules) + '\n')
}
