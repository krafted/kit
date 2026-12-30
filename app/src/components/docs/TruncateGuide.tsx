import { Truncate } from '@kit/react/truncate'
import { ListTodo } from 'lucide-react'

export function TruncatePreview() {
  return (
    <div className="truncate-preview">
      <ListTodo size={16} aria-hidden="true" />
      <Truncate>
        Review the updated release notes and include the new keyboard shortcuts before publishing.
      </Truncate>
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
      <h2 id="api-reference">API Reference</h2>
      <p>Set these CSS custom properties on the component or a parent.</p>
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
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Hover or focus an overflowing line to start the loop. Press Escape to stop it. Swipe or use the arrow
        keys to scroll manually. Reduced motion turns off automatic scrolling. Screen readers receive the full
        text once.
      </p>
    </>
  )
}
