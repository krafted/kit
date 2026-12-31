import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { SegmentedControl } from '@kit/react/segmented-control'
import { List, LayoutGrid, Columns3 } from 'lucide-react'
import { useState } from 'react'
import { PreviewControls, Choice } from './PreviewControls'
export function SegmentedPreview() {
  const [material, set] = useState<'flat' | 'glass'>('flat')
  return (
    <div className="tooltip-demo">
      <div className={material === 'glass' ? 'samples toolbar-art' : 'samples'}>
        <Example>
          <SegmentedControl.Root
            material={material}
            className="view-picker"
            aria-label="View"
            defaultValue="list"
          >
            <SegmentedControl.Item value="list" aria-checked>
              <List size={15} />
              List
            </SegmentedControl.Item>
            <SegmentedControl.Item value="grid">
              <LayoutGrid size={15} />
              Grid
            </SegmentedControl.Item>
            <SegmentedControl.Item value="board">
              <Columns3 size={15} />
              Board
            </SegmentedControl.Item>
          </SegmentedControl.Root>
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Material" options={['flat', 'glass'] as const} value={material} change={set} />
      </PreviewControls>
    </div>
  )
}
export function SegmentedGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Set <code>material="glass"</code> to float the control over artwork. The default is flat. Give each{' '}
        <code>SegmentedControl.Item</code> a unique value. Add icons alongside the label or use text alone.
        The selected option stays highlighted while a softer highlight follows the pointer. On touchscreens,
        tap a choice or slide across the control and lift to select. If the choices overflow, swipe to scroll
        and tap to select.
      </p>
      <ApiReference component="segmented-control" />
      <p>
        Use <code>defaultValue</code> for local state or pass <code>value</code> and{' '}
        <code>onValueChange</code> to control the selection. Vue emits <code>valueChange</code>. Lit emits{' '}
        <code>value-change</code> with the selected value in <code>event.detail</code>. Set{' '}
        <code>disabled</code> on unavailable items.
      </p>
      <p>
        Set <code>--segment-radius</code> on the root to adjust both radii. Each segment sits one pixel inside
        the border, one pixel from its neighbor.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Label the radio group with <code>aria-label</code> or <code>label</code> in Lit. Tab enters the group.
        Arrow keys cycle through available choices. Home and End select the first and last enabled options.
      </p>
    </>
  )
}
