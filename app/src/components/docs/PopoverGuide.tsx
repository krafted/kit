import { useState } from 'react'
import { Button } from '@kit/react/button'
import { Popover } from '@kit/react/popover'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Choice, PreviewControls } from './PreviewControls'
import type { Side, Align } from '@kit/core/selection-group'

export function PopoverPreview() {
  const [side, place] = useState<Side>('top')
  const [align, justify] = useState<Align>('center')
  const [activation, activate] = useState<'click' | 'hover'>('click')
  return (
    <div className="tooltip-demo">
      <div className="samples">
        <Example>
          <Popover.Root>
            <Button variant="outline" type="button">
              Project details
            </Button>
            <Popover.Content aria-label="Project details" side={side} align={align} activation={activation}>
              <strong>Atlas</strong>
              <br />
              12 files · Updated today
            </Popover.Content>
          </Popover.Root>
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Open" options={['click', 'hover'] as const} value={activation} change={activate} />
        <Choice
          label="Side"
          options={['top', 'right', 'bottom', 'left'] as const}
          value={side}
          change={place}
        />
        <Choice label="Align" options={['start', 'center', 'end'] as const} value={align} change={justify} />
      </PreviewControls>
    </div>
  )
}
export function PopoverGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place a button immediately before <code>Popover.Content</code> inside <code>Popover.Root</code>. The
        panel opens on click or tap. Set <code>activation="hover"</code> to also open on hover and keyboard
        focus. You can move from the button into the panel to use links and controls.
      </p>
      <p>
        The panel opens above the button by default, centered with an 8px gap. Use <code>sideOffset</code> for
        the gap and <code>alignOffset</code> to shift along the edge in pixels. The panel flips and stays
        inside the viewport when space is tight.
      </p>
      <ApiReference component="popover" />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use a named button with <code>type="button"</code>. Give the panel an accessible name. Tab moves into
        interactive content. Press Escape or click outside to dismiss.
      </p>
    </>
  )
}
