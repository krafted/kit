import { $ } from 'bun'
import { existsSync } from 'node:fs'

if (existsSync('.git') && !process.env.CI) {
  // Remove only the project's former hook path, preserving other Git configurations.
  const path = await $`git config --local --get core.hooksPath`.quiet().nothrow()
  if (path.text().trim() === '.githooks') await $`git config --local --unset core.hooksPath`
  await $`prek install --scope repo --hook-command "bun run prek"`
}
