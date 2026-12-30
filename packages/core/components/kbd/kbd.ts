import {
  Command,
  Option,
  ArrowBigUp,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  CornerDownLeft,
  Delete,
  Space,
  MoveRight,
  type IconNode,
} from 'lucide'
import { classes } from './kbd.gen'
import './kbd.gen.css'
export { classes }
export type KbdOptions = { keys: readonly string[]; icons?: Record<string, IconNode | null>; label?: string }
const icons: Record<string, IconNode> = {
  command: Command,
  shift: ArrowBigUp,
  control: ChevronUp,
  option: Option,
  enter: CornerDownLeft,
  backspace: Delete,
  space: Space,
  arrowup: ArrowUp,
  arrowdown: ArrowDown,
  arrowleft: ArrowLeft,
  arrowright: ArrowRight,
  tab: MoveRight,
}
const aliases: Record<string, string> = {
  cmd: 'command',
  meta: 'command',
  '⌘': 'command',
  ctrl: 'control',
  '⌃': 'control',
  alt: 'option',
  '⌥': 'option',
  '⇧': 'shift',
  return: 'enter',
  '↵': 'enter',
}
function canonical(key: string) {
  const name = key.toLowerCase()
  return Object.hasOwn(aliases, name) ? aliases[name] : name
}
function glyph(name: string, custom: NonNullable<KbdOptions['icons']>) {
  if (Object.hasOwn(custom, name)) return custom[name]
  return Object.hasOwn(icons, name) ? icons[name] : null
}
function mask(nodes: IconNode) {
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
export function keycaps(props: KbdOptions) {
  const overrides = props.icons ?? {}
  return props.keys.map((text) => {
    const name = canonical(text)
    const node = glyph(name, overrides)
    return { text, label: node ? name : text, mask: node ? mask(node) : undefined }
  })
}
