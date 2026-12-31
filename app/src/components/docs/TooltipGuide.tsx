import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { useState } from 'react'
import { Heart, ThumbsUp, PartyPopper, Lightbulb, Smile } from 'lucide-react'
import { Button } from '@kit/react/button'
import { Tooltip } from '@kit/react/tooltip'
import type { Side, Align } from '@kit/core/selection-group'
import { PlacementControls } from './PreviewControls'
const reactions = [
  ['Like', ThumbsUp, '#87bfff'],
  ['Love', Heart, '#ff859c'],
  ['Celebrate', PartyPopper, '#bf9aff'],
  ['Insightful', Lightbulb, '#f8c661'],
  ['Funny', Smile, '#85dbb2'],
] as const
export function TooltipPreview() {
  const [side, setSide] = useState<Side>('top')
  const [align, setAlign] = useState<Align>('center')
  const [active, select] = useState('')
  return (
    <div className="tooltip-demo">
      <div className="samples" role="group" aria-label="Reactions">
        {reactions.map(([label, Icon, color]) => (
          <Example key={label}>
            <Tooltip.Root key={label}>
              <Button
                variant={active === label ? 'secondary' : 'ghost'}
                shape="circle"
                aria-label={label}
                aria-pressed={active === label}
                onClick={() => select(active === label ? '' : label)}
              >
                <Icon aria-hidden size={18} color={active === label ? color : 'var(--muted-foreground)'} />
              </Button>
              <Tooltip.Content side={side} align={align}>
                <Icon size={14} color={color} aria-hidden />
                {label}
              </Tooltip.Content>
            </Tooltip.Root>
          </Example>
        ))}
      </div>
      <PlacementControls {...{ side, align, setSide, setAlign }} />
    </div>
  )
}
export function TooltipGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Hover or focus a reaction above. On touchscreens, start beside the buttons and slide across them to
        preview each label. The glass moves and resizes as you cross each button. Lift to dismiss, or tap a
        button directly to react.
      </p>
      <p>
        Place a button or link inside <code>Tooltip.Root</code>, immediately followed by{' '}
        <code>Tooltip.Content</code>. Text and icons sit together in the center of the glass. You can also
        pass a custom label or shortcut.
      </p>
      <ApiReference component="tooltip" />
      <p>
        Set <code>side</code> to top, bottom, left or right and <code>align</code> to start, center or end on
        the content. The default is top center. Adjust the gap with <code>sideOffset</code> (6 by default) and
        shift along the edge with <code>alignOffset</code> (0 by default).
      </p>
      <p>
        The tooltip flips when space runs out. During a swipe it follows your finger with a 28px gap and
        leaves scrolling enabled.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Give the trigger its own accessible name. The tooltip adds a description and closes on Escape or blur.
        Opening a menu or native popover dismisses its trigger’s tooltip. Set <code>aria-expanded</code> on
        custom triggers. Keep its content noninteractive and provide essential information outside the tooltip
        too.
      </p>
    </>
  )
}
