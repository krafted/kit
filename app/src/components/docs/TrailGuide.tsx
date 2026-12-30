import { Menu } from '@kit/react/menu'
import { Check, ChevronDown } from 'lucide-react'
import { segmentLength } from '@kit/core/turn-trail'
import { TurnTrail } from '@kit/react/turn-trail'
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import './trail.css'

const turns = [
  [
    'Build a conversation timeline.',
    'I’ll map each turn to a small mark beside the chat. Longer responses will get wider marks.',
  ],
  ['Keep it subtle.', 'Only the current mark will stand out.'],
  [
    'How does it track my place?',
    'Scroll down and the highlight follows the last visible turn. Scroll up and it follows the first. That way the mark always points to the part of the conversation coming into view.',
  ],
  ['Can I jump to a turn?', 'Yes. Select a mark to jump.'],
  ['Add a preview.', 'Hover over a mark or focus it with the keyboard to preview the prompt.'],
  [
    'What about long conversations?',
    'You can scroll the trail without moving the chat. A fade at the top means there are earlier turns. A fade at the bottom means there are more ahead.',
  ],
  [
    'Make the edges interactive.',
    'Hover over a fade to scroll. Move closer to the edge to speed up, or away to stop.',
  ],
  [
    'Support keyboard navigation.',
    'Arrow keys step between turns. Home and End go to the first and last. Enter selects a turn and Escape dismisses the preview.',
  ],
  ['Allow custom sizes.', 'Pass a token count as the size.'],
  ['Will streaming change the widths?', 'Yes, as the reply grows.'],
  ['Try it on the right.', 'Switch the side to right and the marks line up against the opposite edge.'],
  [
    'How about the corners?',
    'Set align to start or end to pin the trail to a corner. Top and bottom placements run horizontally.',
  ],
  [
    'Test it on mobile.',
    'The marks have more space between them on touch screens. Swipe along the trail to browse.',
  ],
  [
    'Document the API.',
    'I added examples for React, Vue, Solid and Lit. Each one shows how to match a mark to its turn, add a preview and jump to a message without scrolling the whole page.',
  ],
  ['Ready to ship?', 'Yes. Select the first mark to review from the start.'],
].map(([prompt, reply], index) => ({
  prompt,
  reply,
  size: prompt.length + reply.length,
  id: String(index + 1),
}))
const largest = Math.max(...turns.map((t) => t.size))
export function TrailPreview() {
  const id = useId()
  const chat = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = chat.current!
    view.dataset.ready = ''
    view.scrollTop = view.scrollHeight
  }, [])
  const [side, setSide] = useState<'left' | 'right' | 'top' | 'bottom'>('left')
  const [align, setAlign] = useState<'start' | 'center' | 'end'>('center')
  return (
    <div className="trail-sample">
      <div className="trail-frame" data-placement={side}>
        <Conversation id={id} chat={chat} />
        <TurnTrail.Root
          viewportId={id}
          side={side}
          align={align}
          onTurnSelect={(value) => jump(chat.current!, value)}
        >
          {turns.map((t) => (
            <TurnTrail.Segment
              key={t.id}
              value={t.id}
              size={t.size}
              style={{ '--length': segmentLength(t.size, largest) } as CSSProperties}
              label={'Turn ' + t.id + ': ' + t.prompt}
            >
              <strong className="trail-meta">Turn {t.id}</strong>
              {t.prompt}
            </TurnTrail.Segment>
          ))}
        </TurnTrail.Root>
      </div>
      <div className="trail-controls">
        <Choice
          label="Side"
          options={['left', 'right', 'top', 'bottom'] as const}
          value={side}
          change={setSide}
        />
        <Choice label="Align" options={['start', 'center', 'end'] as const} value={align} change={setAlign} />
      </div>
    </div>
  )
}
export function TrailGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place <code>TurnTrail.Root</code> beside the scrollable chat inside a positioned container. Set{' '}
        <code>viewportId</code> to the chat’s ID. Give each turn a unique <code>data-turn-id</code> matching
        its segment’s <code>value</code>, in reading order.
      </p>
      <p>
        Put preview content inside <code>TurnTrail.Segment</code>. Use text or non-interactive markup. The
        segment’s label doubles as the preview when empty.
      </p>
      <h2 id="api-reference">API Reference</h2>
      <p>
        <code>side</code> defaults to left. Left and right stack marks vertically. Top and bottom run
        horizontally. Set <code>align</code> to start, center (default) or end to anchor the trail along that
        edge.
      </p>
      <p>
        Use <code>onTurnSelect(value)</code> to scroll your chat. The highlighted turn follows the bottom edge
        when moving down and the top edge when moving up.
      </p>
      <p>
        By default, marks scale with rendered turn height. The demo sets <code>size</code> to the combined
        character count of each prompt and reply. You can also use token counts. Set{' '}
        <code>--trail-limit</code> to change the 240px scroll limit. Override <code>--trail-muted</code>,{' '}
        <code>--trail-hover</code> and <code>--trail-active</code> to customize the neutral colors.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Give each segment a descriptive <code>label</code>. The current turn uses{' '}
        <code>aria-current="location"</code>. Use the arrow keys, Home or End to browse, Enter or Space to
        select, and Escape to dismiss the preview.
      </p>
    </>
  )
}

function jump(view: HTMLDivElement, value: string) {
  const turn = view.children[Number(value) - 1] as HTMLElement
  const box = turn.getBoundingClientRect()
  const viewport = view.getBoundingClientRect()
  const down = box.bottom > viewport.bottom
  const top = down
    ? Math.floor(view.scrollTop + box.bottom - viewport.bottom)
    : Math.ceil(view.scrollTop + box.top - viewport.top)
  view.scrollTo({
    top,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

function Conversation({ id, chat }: { id: string; chat: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div
      className="trail-chat"
      id={id}
      ref={chat}
      tabIndex={0}
      role="region"
      aria-label="Example conversation"
    >
      {turns.map((t) => (
        <div key={t.id} data-turn-id={t.id}>
          <span>{t.prompt}</span>
          <p>{t.reply}</p>
        </div>
      ))}
    </div>
  )
}

type ChoiceProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T
  change: (v: T) => void
}
function Choice<T extends string>({ label, options, value, change }: ChoiceProps<T>) {
  return (
    <Menu.Root>
      <Menu.Trigger variant="outline" size="sm">
        <span>{label}</span> {value} <ChevronDown size={13} aria-hidden />
      </Menu.Trigger>
      <Menu.Content side="top" aria-label={label}>
        {options.map((option) => (
          <Menu.RadioItem key={option} checked={option === value} onClick={() => change(option)}>
            {option === value && (
              <Menu.Icon>
                <Check size={14} />
              </Menu.Icon>
            )}
            {option}
          </Menu.RadioItem>
        ))}
      </Menu.Content>
    </Menu.Root>
  )
}
