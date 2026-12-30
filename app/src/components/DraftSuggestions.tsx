import { SuggestionMenu, type Suggestion } from '@kit/react/suggestion-menu'
import { Glass } from '@kit/react/glass'
import { useRef, useState, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { suggestions } from '../lib/suggestions'
import './suggestions.css'

type Preview = { item: Suggestion; anchor: HTMLElement }
export function DraftSuggestions() {
  const [preview, set] = useState<Preview>()
  return (
    <>
      <SuggestionMenu items={suggestions} onTokenClick={(item, anchor) => set({ item, anchor })} />
      {preview &&
        createPortal(<TokenPreview preview={preview} close={() => set(undefined)} />, document.body)}
    </>
  )
}
function TokenPreview({ preview, close }: { preview: Preview; close: () => void }) {
  const { item, anchor } = preview
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.showPopover()
    function position() {
      const rect = anchor.getBoundingClientRect()
      const left = Math.min(
        innerWidth - panel.offsetWidth - 12,
        rect.left + rect.width / 2 - panel.offsetWidth / 2,
      )
      panel.style.left = Math.max(left, 12) + 'px'
      const above = rect.top - panel.offsetHeight - 8
      panel.style.top = (above < 8 ? rect.bottom + 8 : above) + 'px'
    }
    position()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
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
      <Glass className="token-card">
        <span style={{ color: item.color }}>{item.group}</span>
        <strong>{item.label}</strong>
        <span>{item.detail}</span>
      </Glass>
    </div>
  )
}
