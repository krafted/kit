import { css, type Example, js } from './native'
const paths: Record<string, string> = {
  '−': 'M5 12h14',
  '+': 'M5 12h14M12 5v14',
  Fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  Grid: 'M3 3h18v18H3zM3 12h18M12 3v18',
  Camera: 'M3 6h5l2-3h4l2 3h5v14H3zM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
  Record: 'M2 6h13v12H2zM15 10l7-4v12l-7-4z',
}
function glyph(e: Example, key: string) {
  if (!paths[key]) return key
  return e.tag(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'aria-hidden': 'true',
      style: 'stroke-width:2;stroke-linecap:round;stroke-linejoin:round',
    },
    e.tag('path', { d: paths[key] }),
  )
}
function controls(e: Example): Example['tag'] {
  return (name, props, ...children) => {
    const control = e.tag(name, props, ...children)
    if (!['Button', 'select'].includes(name)) return control
    return e.tag('Tooltip.Root', {}, control, e.tag('Tooltip.Content', {}, String(props?.['aria-label'])))
  }
}
function zoom(e: Example) {
  const t = controls(e)
  const zoom = e.state('zoom', '100')
  const grid = e.state('grid', 'false')
  const button = (label: string, text: string, update: string, attrs = {}) =>
    t(
      'Button',
      {
        type: 'button',
        size: 'sm',
        variant: 'ghost',
        'aria-label': label,
        shape: paths[text] ? 'square' : 'rectangle',
        onClick: js('() => { ' + update + ' }'),
        ...attrs,
      },
      glyph(e, text),
    )
  return [
    t(
      'Toolbar.Group',
      { 'aria-label': 'Zoom' },
      button('Zoom out', '−', zoom.set(zoom.read + ' - 25'), { disabled: js(zoom.read + ' <= 25') }),
      button('Reset zoom', e.text(zoom.value) + '%', zoom.set('100')),
      button('Zoom in', '+', zoom.set(zoom.read + ' + 25'), { disabled: js(zoom.read + ' >= 200') }),
    ),
    t('Toolbar.Separator'),
    t(
      'Toolbar.Group',
      { 'aria-label': 'Canvas' },
      button('Fit to canvas', 'Fit', zoom.set('75')),
      button('Grid', 'Grid', grid.set('!' + grid.read), { 'aria-pressed': js(grid.value) }),
    ),
  ]
}
function capture(e: Example) {
  const t = controls(e)
  const record = e.state('record', 'false')
  const shots = e.state('shots', '0')
  return [
    t(
      'SegmentedControl.Root',
      { 'aria-label': 'View', defaultValue: 'front' },
      t('SegmentedControl.Item', { value: 'front' }, 'Front'),
      t('SegmentedControl.Item', { value: '3d' }, '3D'),
    ),
    t('Toolbar.Separator'),
    t(
      'Toolbar.Group',
      { 'aria-label': 'Capture' },
      t(
        'Button',
        {
          type: 'button',
          variant: 'ghost',
          size: 'sm',
          'aria-label': 'Take snapshot',
          onClick: js('() => { ' + shots.set(shots.read + ' + 1') + ' }'),
        },
        glyph(e, 'Camera'),
        e.text(shots.value + ' || ""'),
      ),
      t(
        'Button',
        {
          type: 'button',
          variant: 'ghost',
          'aria-pressed': js(record.value),
          size: 'sm',
          shape: 'square',
          'aria-label': 'Record',
          onClick: js('() => { ' + record.set('!' + record.read) + ' }'),
        },
        glyph(e, 'Record'),
      ),
    ),
  ]
}
export const playbackLayout = { flexWrap: 'nowrap', borderRadius: '28px', paddingInline: '10px' } as const
export const speedStyle = {
  borderRadius: '999px',
  minHeight: '36px',
  paddingInlineStart: '13px',
  backgroundColor: 'var(--control-fill)',
  borderColor: 'transparent',
  fontVariantNumeric: 'tabular-nums',
}
function playback(e: Example) {
  const t = controls(e)
  return [
    t(
      'div',
      { style: 'width:220px;max-width:100%;min-width:0' },
      t('Slider', { tooltip: true, size: 'sm', variant: 'scrubber', 'aria-label': 'Playback position' }),
    ),
    t(
      'Field',
      { size: 'sm' },
      t(
        'select',
        { 'aria-label': 'Playback speed', style: css(speedStyle) },
        ...['1×', '1.5×', '2×'].map((v) => t('option', {}, v)),
      ),
    ),
  ]
}
export function toolbar(e: Example) {
  const { Example: mode, Material: material, Size: size, Orientation: orientation } = e.options
  const demo: Record<string, (e: Example) => string[]> = { zoom, capture, playback }
  return e.tag(
    'Toolbar.Root',
    {
      'aria-label': 'Canvas tools',
      material,
      size,
      orientation,
      style: mode === 'playback' ? css(playbackLayout) : undefined,
    },
    ...demo[mode](e),
  )
}
