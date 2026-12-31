import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Composer } from '@kit/react/composer'
import { DraftSuggestions } from '../DraftSuggestions'
import { useState } from 'react'

export function SuggestionPreview() {
  const [result, set] = useState('')
  return (
    <div className="suggestion-demo">
      <Example>
        <Composer.Root
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.target as HTMLFormElement
            set(String(new FormData(form).get('message')))
            form.reset()
          }}
        >
          <Composer.Addon>
            <DraftSuggestions />
          </Composer.Addon>
          <Composer.Box>
            <Composer.Input defaultValue="Review [MAP-24](kit:context/MAP-24) " />
            <Composer.Toolbar>
              <Composer.Action />
            </Composer.Toolbar>
          </Composer.Box>
        </Composer.Root>
      </Example>
      <div role="status">{result || 'Type @, / or $ to browse. Send to see the Markdown.'}</div>
    </div>
  )
}
export function SuggestionGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place a single <code>SuggestionMenu</code> inside <code>Composer.Addon</code>. It temporarily replaces
        the queue while you browse. The selected token replaces only the trigger and query at your cursor.
        Attached items disappear from their menu until you remove the last copy of the token from the draft.
      </p>
      <ApiReference component="suggestion-menu" />
      <p>
        Give each item a <code>trigger</code>, a stable <code>id</code>, a searchable <code>label</code> and a
        short <code>value</code> for the token. Add a <code>group</code>, <code>detail</code>, Lucide{' '}
        <code>icon</code> or CSS <code>color</code>. Typing after a trigger ranks matches across its groups.
      </p>
      <p>
        Use <code>onSelect(item)</code> to observe insertion. Pass <code>onTokenClick(item, anchor)</code> to
        make tokens buttons that can open a preview. The example shows suggestions only and does not execute
        commands.
      </p>
      <p>
        Form values and copied text use Markdown links such as <code>[MAP-24](kit:context/MAP-24)</code>. The
        other built-in namespaces are <code>command</code> and <code>skill</code>. Pasting a matching link
        restores its token. Unknown links remain text.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Label the input and use <code>label</code> to name the list. Up and Down cycle through options while
        focus stays in the editor. Enter or Tab inserts the highlighted token, even before you filter the
        menu. Escape dismisses the menu. Use Shift+Enter for a new line.
      </p>
    </>
  )
}
