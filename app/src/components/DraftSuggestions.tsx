import { Example } from './docs/examples/Example'
import { placePanel, releasePanel } from '@kit/core/anchor'
import { SuggestionMenu, type Suggestion } from '@kit/react/suggestion-menu'
import { Glass } from '@kit/react/glass'
import { memo, useRef, useState, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { suggestions } from '../lib/suggestions'
import './suggestions.css'

type Preview = { item: Suggestion; anchor: HTMLElement }
export const DraftSuggestions = memo(function DraftSuggestions() {
  const [preview, set] = useState<Preview>()
  return (
    <>
      <Example>
        <SuggestionMenu items={suggestions} onTokenClick={(item, anchor) => set({ item, anchor })} />
      </Example>
      {preview &&
        createPortal(<TokenPreview preview={preview} close={() => set(undefined)} />, document.body)}
    </>
  )
})
function TokenPreview({ preview, close }: { preview: Preview; close: () => void }) {
  const { item, anchor } = preview
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.showPopover()
    function position() {
      const rect = anchor.getBoundingClientRect()
      placePanel(panel, anchor, {
        side: rect.top < panel.offsetHeight + 16 ? 'bottom' : 'top',
        edge: 12,
        gap: 8,
      })
    }
    position()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      releasePanel(panel)
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [anchor])
  return (
    <div
      ref={ref}
      popover="auto"
      className="token-panel"
      onToggle={(e) => {
        if (e.newState === 'closed') close()
      }}
    >
      <Example>
        <Glass className="token-card">
          <span style={{ color: item.color }}>{item.group}</span>
          <strong>{item.label}</strong>
          <span>{item.detail}</span>
        </Glass>
      </Example>
    </div>
  )
}
