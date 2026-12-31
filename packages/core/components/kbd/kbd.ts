import '../../theme.css'
import { mask } from '../../lib/icon-mask'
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
  ArrowRightToLine,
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
  tab: ArrowRightToLine,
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
export function keycaps(props: KbdOptions) {
  const overrides = props.icons ?? {}
  return props.keys.map((text) => {
    const name = canonical(text)
    const node = glyph(name, overrides)
    return { text, label: node ? name : text, mask: node ? mask(node) : undefined }
  })
}

export function shortcutLabel({ keys, label }: KbdOptions) {
  return label ?? keys.join(' + ')
}
