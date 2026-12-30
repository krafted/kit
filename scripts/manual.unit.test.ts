import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { it, expect } from 'vitest'

type File = { path: string; content: string }
const registry = JSON.parse(readFileSync('app/public/r/registry.json', 'utf8')) as {
  items: { name: string; files: File[] }[]
}
it.each(registry.items)('ships the editable $name files shown in Manual', ({ name, files }) => {
  const component = name.split('-')[0]
  const zip = unzipSync(readFileSync('app/public/r/' + name + '.zip'))
  const manual = JSON.parse(readFileSync('app/generated/' + name + '.json', 'utf8')) as { files: File[] }
  expect(Object.keys(zip)).toEqual(manual.files.map((file) => component + '/' + file.path))
  for (const file of manual.files) {
    const source = strFromU8(zip[component + '/' + file.path])
    expect(source).toBe(file.content)
    expect(source).not.toMatch(/\.gen\.|@kit\//)
  }
  if (component === 'composer') return
  expect(manual.files.some((file) => file.path.endsWith('.stylex.ts'))).toBe(true)
  expect(files.some((file) => file.path.endsWith('.gen.css'))).toBe(true)
})
