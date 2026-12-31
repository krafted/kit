import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Kbd } from '@kit/react/kbd'
export function KbdPreview() {
  return (
    <div className="key-examples">
      {[
        ['Search', 'K'],
        ['Save', 'S'],
        ['Undo', 'Z'],
      ].map(([action, key]) => (
        <span key={key}>
          {action}
          <Example>
            <Kbd keys={['Command', key]} />
          </Example>
        </span>
      ))}
    </div>
  )
}
export function KbdGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Put the shortcut next to its action label. Command uses Kbd for each item’s <code>shortcut</code>.
      </p>
      <ApiReference component="kbd" />
      <p>
        Pass an ordered array of strings to <code>keys</code>. Command, Control, Shift, Option, Enter, arrows
        and other special keys use Lucide glyphs. Pass an <code>icons</code> map with lowercase names to
        replace them. For example, import <code>CornerDownRight</code> from <code>lucide</code> and pass{' '}
        <code>{'{ enter: CornerDownRight }'}</code>. Use <code>null</code> to show the original text.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Each icon has a spoken key name. The group name joins the keys with a plus sign. Use{' '}
        <code>label</code> to override it. Register the shortcut separately and set{' '}
        <code>aria-keyshortcuts</code> on its control.
      </p>
    </>
  )
}
