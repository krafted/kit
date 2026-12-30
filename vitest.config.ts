import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import vue from '@vitejs/plugin-vue'
import solid from 'vite-plugin-solid'
import react from '@vitejs/plugin-react'
const browser = () => ({
  enabled: true,
  provider: playwright(),
  headless: true,
  instances: [{ browser: 'chromium' as const }],
})
export default defineConfig({
  test: {
    projects: [
      {
        oxc: { jsx: { importSource: 'remix/component', runtime: 'automatic' } },
        test: { name: 'remix', include: ['packages/remix/**/*.browser.test.tsx'], browser: browser() },
      },
      { test: { name: 'unit', include: ['**/*.unit.test.ts'] } },
      {
        plugins: [vue(), react()],
        optimizeDeps: { include: ['lit/directives/ref.js', '@tanstack/react-router', '@pierre/diffs/react'] },
        test: {
          name: 'components',
          include: ['app/src/**/*.browser.test.tsx', 'packages/{core,vue,lit,react}/**/*.browser.test.ts*'],
          browser: browser(),
        },
      },
      {
        plugins: [svelte({ configFile: false })],
        test: { name: 'svelte', include: ['packages/svelte/**/*.browser.test.ts'], browser: browser() },
      },
      {
        plugins: [solid()],
        test: { name: 'solid', include: ['packages/solid/**/*.browser.test.tsx'], browser: browser() },
      },
    ],
  },
})
