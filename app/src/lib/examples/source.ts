import { field } from './field'
import { dialog, accordion } from './panels'
import type { Primitive } from '../primitives'
import { Example, type Syntax, type Settings } from './native'
import { toolbar } from './toolbar'
import { simple } from './simple'
import { collections } from './collections'
import { composer, questionnaire, suggestion, selection } from './composer'

export type Demo = Primitive | 'composer'
const recipes: Record<Demo, (e: Example) => string> = {
  ...simple,
  field,
  accordion,
  dialog,
  toolbar,
  ...collections,
  composer,
  questionnaire,
  'suggestion-menu': suggestion,
  'selection-group': selection,
}
const initial: Partial<Record<Demo, Settings>> = {
  dialog: {
    Size: 'md',
    Presentation: 'auto',
    Material: 'solid',
    'Sheet scale': 'off',
    'Page scale': 'off',
    Outside: 'close',
  },
  field: { Size: 'md', Example: 'updates', State: 'enabled' },
  accordion: { Mode: 'single' },
  toolbar: { Example: 'zoom', Material: 'glass', Size: 'default', Orientation: 'horizontal' },
  popover: { Side: 'top', Align: 'center', Open: 'click' },
  button: { Variant: 'primary', Size: 'md', Shape: 'rectangle' },
  table: { Density: 'default', Highlight: 'auto' },
  tabs: { Style: 'default', Layout: 'horizontal', Scroll: 'buttons' },
  'turn-trail': { Side: 'left', Align: 'center' },
  'selection-group': { Side: 'top', Align: 'center' },
  questionnaire: { Example: 'steps' },
  composer: { Size: 'default' },
  shimmer: { Speed: '120' },
}
export function source(name: Demo, framework: string, settings: Settings) {
  const example = new Example(framework as Syntax, { ...initial[name], ...settings })
  return example.file(recipes[name](example))
}
