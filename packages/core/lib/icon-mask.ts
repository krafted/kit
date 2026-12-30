import type { IconNode } from 'lucide'
export function mask(nodes: IconNode) {
  const shapes = nodes
    .map(([tag, attrs]) => {
      const attributes = Object.entries(attrs)
        .map(([name, value]) => name + '="' + value + '"')
        .join(' ')
      return '<' + tag + ' ' + attributes + '/>'
    })
    .join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    shapes +
    '</svg>'
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'
}
