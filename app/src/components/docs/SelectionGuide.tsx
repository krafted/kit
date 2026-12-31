import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { PlacementControls } from './PreviewControls'
import type { Side, Align } from '@kit/core/selection-group'
import { SelectionGroup } from '@kit/react/selection-group'
import { Button } from '@kit/react/button'
import { MessageSquareText, MessageSquareShare, TextSelect } from 'lucide-react'
import { useRef, useState } from 'react'
import './selection.css'

export function SelectionPreview() {
  const [side, setSide] = useState<Side>('top')
  const [align, setAlign] = useState<Align>('center')
  const passage = useRef<HTMLSpanElement>(null)
  const [result, setResult] = useState('')
  function select() {
    const range = document.createRange()
    range.selectNodeContents(passage.current!)
    const selection = window.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
  }
  return (
    <div className="selection-preview">
      <Example>
        <SelectionGroup.Root>
          <p>
            Good design starts with <span ref={passage}>a good question</span>.
          </p>
          <SelectionGroup.Toolbar side={side} align={align}>
            <SelectionGroup.Action onClick={(text) => setResult('Chat · ' + text)}>
              <MessageSquareText aria-hidden /> Add to chat
            </SelectionGroup.Action>
            <SelectionGroup.Action onClick={(text) => setResult('Side chat · ' + text)}>
              <MessageSquareShare aria-hidden /> Add to side chat
            </SelectionGroup.Action>
          </SelectionGroup.Toolbar>
        </SelectionGroup.Root>
      </Example>
      <Example>
        <Button size="sm" variant="secondary" shape="pill" onClick={select}>
          <TextSelect size={14} aria-hidden /> Select text
        </Button>
      </Example>
      <span role="status">{result}</span>
      <PlacementControls side={side} align={align} setSide={setSide} setAlign={setAlign} />
    </div>
  )
}
export function SelectionGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Wrap selectable text and one <code>SelectionGroup.Toolbar</code> in <code>SelectionGroup.Root</code>.
        Each <code>SelectionGroup.Action</code> uses Kit Button. Add an icon alongside its label or supply an
        accessible name for an icon-only action.
      </p>
      <ApiReference component="selection-group" />
      <p>
        Set <code>side</code> to top (default), bottom, left or right. Set <code>align</code> to start, center
        (default) or end. The toolbar opens toward the available space when the preferred side is too close to
        the viewport edge.
      </p>
      <p>
        Each action receives the selected string through <code>onClick</code> or Vue’s <code>@click</code>. In
        Lit, listen for <code>selection-action</code> and read the text from <code>event.detail</code>. The
        demo shows the destination and excerpt locally. It does not send messages.
      </p>
      <p>
        Only nonempty text selections inside the root open the toolbar. Use regular document text. Native
        input and textarea selections are outside its scope.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Triple-click a paragraph or use Select text, then press <kbd>Alt</kbd> + <kbd>F10</kbd> to focus the
        toolbar. Move with Left, Right, Home and End. Press Enter or Space to choose an action, or Escape to
        dismiss. Reduced motion disables the entrance animation.
      </p>
    </>
  )
}
