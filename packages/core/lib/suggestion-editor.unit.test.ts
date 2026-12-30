import { it, expect } from 'vitest'
import { EditorState, Selection } from 'prosemirror-state'
import { markdown, parseDraft, queryAt } from './suggestion-editor'
const item = { trigger: '@', id: 'roadmap/v2 (draft)', value: 'Plan [v2]', label: 'Plan' }
it('escapes link delimiters and leaves unknown links as text', () => {
  const link = markdown(item)
  expect(link).toBe(String.raw`[Plan \[v2\]](kit:context/roadmap%2Fv2%20%28draft%29)`)
  const text = 'Open ' + link + ' [unrelated](kit:context/other)'
  const doc = parseDraft(text, [item])
  expect(doc.textContent).toBe(text)
  expect(doc.childCount).toBe(3)
  expect(doc.child(1).isAtom).toBe(true)
  expect(doc.lastChild?.text).toContain('[unrelated]')
})
it('ignores email addresses and recognizes triggers following tokens', () => {
  const state = (value: string) => EditorState.create({ doc: parseDraft(value, [item]) })
  expect(queryAt(state('name@domain'), [item])).toBeUndefined()
  const draft = state(markdown(item) + ' @pl')
  expect(queryAt(draft.apply(draft.tr.setSelection(Selection.atEnd(draft.doc))), [item])).toEqual({
    from: 2,
    to: 5,
    text: 'pl',
    trigger: '@',
  })
})
