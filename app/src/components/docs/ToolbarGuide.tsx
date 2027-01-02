import { playbackLayout, speedStyle } from '../../lib/examples/toolbar'
import { Field } from '@kit/react/field'
import { Slider } from '@kit/react/slider'
import { Tooltip } from '@kit/react/tooltip'
import { useState, type ReactElement } from 'react'
import { Toolbar } from '@kit/react/toolbar'
import { Button } from '@kit/react/button'
import { SegmentedControl } from '@kit/react/segmented-control'
import { Camera, Grid2x2, Maximize, Minus, Plus, Video } from 'lucide-react'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Choice, PreviewControls } from './PreviewControls'

function hint(control: ReactElement<{ 'aria-label'?: string }>) {
  return (
    <Tooltip.Root>
      {control}
      <Tooltip.Content>{control.props['aria-label']}</Tooltip.Content>
    </Tooltip.Root>
  )
}
const icon = { type: 'button', variant: 'ghost', shape: 'square', size: 'sm' } as const
function useZoom() {
  const [zoom, set] = useState(100)
  const [grid, toggle] = useState(false)
  const actions = (
    <>
      <Toolbar.Group aria-label="Zoom">
        {hint(
          <Button {...icon} aria-label="Zoom out" disabled={zoom <= 25} onClick={() => set(zoom - 25)}>
            <Minus size={16} />
          </Button>,
        )}
        {hint(
          <Button type="button" aria-label="Reset zoom" variant="ghost" size="sm" onClick={() => set(100)}>
            {zoom}%
          </Button>,
        )}
        {hint(
          <Button {...icon} aria-label="Zoom in" disabled={zoom >= 200} onClick={() => set(zoom + 25)}>
            <Plus size={16} />
          </Button>,
        )}
      </Toolbar.Group>
      <Toolbar.Separator />
      <Toolbar.Group aria-label="Canvas">
        {hint(
          <Button {...icon} aria-label="Fit to canvas" onClick={() => set(75)}>
            <Maximize size={16} />
          </Button>,
        )}
        {hint(
          <Button {...icon} aria-label="Grid" aria-pressed={grid} onClick={() => toggle(!grid)}>
            <Grid2x2 size={16} />
          </Button>,
        )}
      </Toolbar.Group>
    </>
  )
  return { zoom, grid, actions }
}
function useCapture() {
  const [record, set] = useState(false)
  const [shots, snap] = useState(0)
  return (
    <>
      <SegmentedControl.Root aria-label="View" defaultValue="front">
        <SegmentedControl.Item value="front">Front</SegmentedControl.Item>
        <SegmentedControl.Item value="3d">3D</SegmentedControl.Item>
      </SegmentedControl.Root>
      <Toolbar.Separator />
      <Toolbar.Group aria-label="Capture">
        {hint(
          <Button
            {...icon}
            shape={shots ? 'rectangle' : 'square'}
            aria-label={'Take snapshot, ' + shots + ' saved'}
            onClick={() => snap(shots + 1)}
          >
            <Camera size={16} />
            {shots > 0 && shots}
          </Button>,
        )}
        {hint(
          <Button {...icon} aria-label="Record" aria-pressed={record} onClick={() => set(!record)}>
            <Video size={16} />
          </Button>,
        )}
      </Toolbar.Group>
    </>
  )
}
const playback = (
  <>
    <div style={{ width: '220px', maxWidth: '100%', minWidth: 0 }}>
      <Slider tooltip variant="scrubber" size="sm" aria-label="Playback position" />
    </div>
    <Field size="sm">
      {hint(
        <select aria-label="Playback speed" style={speedStyle}>
          <option>1×</option>
          <option>1.5×</option>
          <option>2×</option>
        </select>,
      )}
    </Field>
  </>
)
function toolbarLayout(mode: string) {
  return mode === 'playback' ? playbackLayout : undefined
}
export function ToolbarPreview() {
  const [mode, show] = useState<'zoom' | 'capture' | 'playback'>('zoom')
  const [material, style] = useState<'glass' | 'solid' | 'flat'>('glass')
  const [size, resize] = useState<'default' | 'compact'>('default')
  const [orientation, orient] = useState<'horizontal' | 'vertical'>('horizontal')
  const { zoom, grid, actions } = useZoom()
  const capture = useCapture()
  return (
    <div className="tooltip-demo">
      <div
        className="samples toolbar-art"
        data-grid={mode === 'zoom' && grid}
        style={{ backgroundSize: (mode === 'zoom' ? zoom : 100) * 1.4 + '% auto' }}
      >
        <Example>
          <Toolbar.Root
            style={toolbarLayout(mode)}
            aria-label="Canvas tools"
            material={material}
            size={size}
            orientation={orientation}
          >
            {{ zoom: actions, capture, playback }[mode]}
          </Toolbar.Root>
        </Example>
      </div>
      <PreviewControls>
        <Choice
          label="Example"
          options={['zoom', 'capture', 'playback'] as const}
          value={mode}
          change={show}
        />
        <Choice
          label="Material"
          options={['glass', 'solid', 'flat'] as const}
          value={material}
          change={style}
        />
        <Choice label="Size" options={['default', 'compact'] as const} value={size} change={resize} />
        <Choice
          label="Orientation"
          options={['horizontal', 'vertical'] as const}
          value={orientation}
          change={orient}
        />
      </PreviewControls>
    </div>
  )
}
export function ToolbarGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place <code>Toolbar.Root</code> in your layout and position it over the canvas or inline. Use{' '}
        <code>Toolbar.Group</code> for related controls and <code>Toolbar.Separator</code> between groups.
        Groups wrap when space runs out. You can also put less common actions in a Menu.
      </p>
      <p>
        Glass adapts to the theme and falls back to an opaque surface when blur is unavailable or reduced
        transparency is enabled. Choose <code>solid</code> for an opaque floating surface or <code>flat</code>{' '}
        for an inline surface without a shadow.
      </p>
      <ApiReference component="toolbar" />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Name the toolbar and each icon button. Wrap individual actions in <code>Tooltip.Root</code> to show
        their labels on hover, keyboard focus or a touch hold. A short tap still activates the button. Use
        Left and Right to move between actions, or Up and Down in a vertical toolbar. Home and End move to the
        first and last available action. Tab reaches embedded fields and segmented controls, which keep their
        own arrow keys.
      </p>
    </>
  )
}
