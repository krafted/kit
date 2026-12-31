import { Example, ExampleFramework } from './examples/Example'
import { useState, useContext } from 'react'
import { Truncate } from '@kit/react/truncate'
import { FileCode } from 'lucide-react'
import { Choice, PreviewControls } from './PreviewControls'

export function TruncatePreview() {
  const framework = useContext(ExampleFramework)
  const extension = ['react', 'solid', 'remix'].includes(framework) ? 'tsx' : 'ts'
  const [variant, setVariant] = useState<'fade' | 'ellipsis'>('fade')
  const [position, setPosition] = useState<'start' | 'middle' | 'end'>('end')
  return (
    <div className="truncate-demo">
      <div className="truncate-preview">
        <FileCode size={16} aria-hidden />
        <Example>
          <Truncate variant={variant} position={position}>
            {`~/Code/web/kit/packages/${framework}/components/truncate/truncate.browser.test.${extension}`}
          </Truncate>
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Variant" options={['fade', 'ellipsis'] as const} value={variant} change={setVariant} />
        {variant === 'ellipsis' && (
          <Choice
            label="Position"
            options={['start', 'middle', 'end'] as const}
            value={position}
            change={setPosition}
          />
        )}
      </PreviewControls>
    </div>
  )
}

export function TruncateGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place plain text inside Truncate and constrain its width with the parent. In a toolbar or queue, keep
        icons and actions outside the moving text. The fade shrinks as each end comes into view. Short lines
        stay still.
      </p>
      <h2 id="api-reference">API reference</h2>
      <p>
        Choose <code>variant="fade"</code> (default) for scrolling or <code>variant="ellipsis"</code> for a
        static line. Set <code>position</code> to <code>start</code> to keep the filename, <code>middle</code>{' '}
        to show both ends of a path, or <code>end</code> (default) to keep the beginning.
      </p>
      <p>Start and end use CSS. Middle loads Pretext to measure the line as its width changes.</p>
      <p>These CSS properties control the fade variant.</p>
      <FadeProperties />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        In fade mode, hover or focus an overflowing line to start the loop. Press Escape to stop it. Swipe or
        use the arrow keys to scroll manually. Reduced motion turns off automatic scrolling. In ellipsis mode,
        hover, focus or swipe onto the shortened line to see the full text in a tooltip. Both variants give
        screen readers the full text once.
      </p>
    </>
  )
}

function FadeProperties() {
  return (
    <table>
      <thead>
        <tr>
          <th>Property</th>
          <th>Default</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <code>--truncate-gap</code>
          </td>
          <td>2rem between repeats</td>
        </tr>
        <tr>
          <td>
            <code>--truncate-fade</code>
          </td>
          <td>12px, capped at 12% of the line width</td>
        </tr>
        <tr>
          <td>
            <code>--truncate-speed</code>
          </td>
          <td>40 pixels per second</td>
        </tr>
      </tbody>
    </table>
  )
}
