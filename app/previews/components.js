// The preview build aliases the imports in this catalog to the chosen framework.
import { components } from '../src/components/docs/examples/components'

export function component(kind) {
  const [name, part] = kind.split('.')
  if (part) return components[name][part]
  return components[name] ?? name
}
