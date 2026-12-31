import { contextSample, type ContextMode } from '../lib/examples/usage'
import { Files } from './QueueAttachment'
import { Example } from './docs/examples/Example'
import { DraftSuggestions } from './DraftSuggestions'
import { Hint } from './Hint'
import { PreviewControls, Choice } from './docs/PreviewControls'
import { Button } from '@kit/react/button'
import { Composer } from '@kit/react/composer'
import { ModelPicker } from './model-picker/ModelPicker'
import { Plus, RotateCcw } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useDemo } from '../lib/useDemo'
import { Queue } from './Queue'
export type Size = 'default' | 'compact'
type Props = {
  children: ReactNode
  onReset?: () => void
  glow?: boolean
  size?: Size
  onSize?: (size: Size) => void
}
export function Demo({ children, onReset, glow, size, onSize }: Props) {
  const [local, change] = useState<Size>('default')
  const selected = size ?? local
  const d = useDemo()
  const [active, setLight] = useState(glow ?? true)
  function select(value: Size) {
    if (onSize) onSize(value)
    else change(value)
  }
  function reset() {
    d.reset()
    change('default')
    onReset?.()
    setLight(glow ?? true)
  }
  return (
    <section className="panel example" aria-label="Composer preview">
      <div className="panelhead">{children}</div>
      <Stage d={d} selected={selected} glow={active} />
      <ComposerControls value={selected} select={select} glow={active} toggle={setLight} reset={reset} />
    </section>
  )
}
function editSettings(editing: DemoState['editing'], selected: Size) {
  if (!editing.active) return { size: selected, input: {} }
  return {
    size: 'default' as const,
    input: { placeholder: 'Edit queued message…' },
    onKeyDown: (e: React.KeyboardEvent) => cancelOnEscape(e, editing),
  }
}
function complete(text: string, assist?: boolean) {
  if (!assist) return
  return exampleSuffix(text)
}
function exampleSuffix(text: string) {
  const sentence = 'Review the latest changes and summarize the results.'
  if (!sentence.toLowerCase().startsWith(text.toLowerCase())) return
  return sentence.slice(text.length)
}
type StageProps = {
  context?: ContextMode
  assist?: boolean
  addon?: ReactNode
  d: ReturnType<typeof useDemo>
  selected: Size
  glow?: boolean
}
export function Stage({ d, context, addon, assist, selected, glow }: StageProps) {
  const settings = editSettings(d.editing, selected)
  return (
    <div className="stage">
      <Example>
        <Composer.Root
          typeToFocus={assist}
          suggestion={complete(d.draft, assist)}
          size={settings.size}
          glow={glow}
          onStop={d.busy ? d.stop : undefined}
          onKeyDownCapture={settings.onKeyDown}
          onSubmit={(e) => {
            e.preventDefault()
            d.send()
          }}
        >
          <Composer.Addon>
            <DraftSuggestions />
            {addon ?? <Queue {...d.queue} />}
          </Composer.Addon>
          <Composer.Box>
            <Files files={d.files} remove={(index) => d.attach(d.files.filter((_, i) => i !== index))} />
            <Composer.Input
              {...settings.input}
              ref={d.field}
              value={d.draft}
              onChange={(e) => d.write(e.target.value)}
            />
            <Composer.Toolbar>
              <Tools say={d.say} attach={(files) => d.attach([...d.files, ...files])} />
              {draftActions(d, context)}
            </Composer.Toolbar>
          </Composer.Box>
        </Composer.Root>
      </Example>
      <span className="notice" role="status">
        {d.notice}
      </span>
    </div>
  )
}
function Tools({ say, attach }: { attach: (files: File[]) => void; say: (text: string) => void }) {
  const files = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        hidden
        ref={files}
        type="file"
        multiple
        onChange={(e) => {
          const selected = Array.from(e.target.files ?? [])
          attach(selected)
          say(selected.map((f) => f.name).join(', '))
          e.target.value = ''
        }}
      />
      <span className="ak-tools">
        <Hint label="Choose local attachment">
          <Button
            variant="ghost"
            size="sm"
            shape="circle"
            className="attachment"
            aria-label="Choose local attachment"
            onClick={() => files.current?.click()}
          >
            <Plus size={16} />
          </Button>
        </Hint>
        <ModelPicker />
      </span>
    </>
  )
}
type DemoState = ReturnType<typeof useDemo>
function nativeKey(e: React.KeyboardEvent | KeyboardEvent) {
  return 'nativeEvent' in e ? e.nativeEvent : e
}
function cancelOnEscape(e: React.KeyboardEvent, editing: DemoState['editing']) {
  const keyboard = nativeKey(e)
  if (keyboard.key !== 'Escape') return
  if (keyboard.isComposing) return
  cancelEdit(e, editing)
}
function cancelEdit(e: React.KeyboardEvent, editing: DemoState['editing']) {
  if (e.currentTarget.querySelector('[data-suggestions]:not([hidden]), :popover-open')) return
  e.preventDefault()
  editing.cancel()
}
function draftActions(d: DemoState, context?: ContextMode) {
  if (!d.editing.active)
    return (
      <>
        {context !== 'off' && <Composer.Context usage={contextSample(context)} />}
        <Composer.Action />
      </>
    )
  return (
    <span className="edit-actions">
      <Example>
        <Button size="sm" variant="ghost" shape="pill" onClick={d.editing.cancel}>
          Cancel
        </Button>
      </Example>
      <Example>
        <Button size="sm" variant="primary" shape="pill" type="submit" disabled={!d.draft.trim()}>
          Save
        </Button>
      </Example>
    </span>
  )
}
type ControlProps = {
  children?: ReactNode
  value: Size
  select: (v: Size) => void
  glow: boolean
  toggle: (v: boolean) => void
  reset: () => void
}
export function ComposerControls({ children, value, select, glow, toggle, reset }: ControlProps) {
  return (
    <PreviewControls>
      <Choice label="Size" options={['default', 'compact'] as const} value={value} change={select} />
      <Choice
        label="Glow"
        options={['on', 'off'] as const}
        value={glow ? 'on' : 'off'}
        change={(v) => toggle(v === 'on')}
      />
      {children}
      <Hint label="Reset example">
        <Button variant="outline" size="sm" shape="square" aria-label="Reset example" onClick={reset}>
          <RotateCcw size={14} aria-hidden />
        </Button>
      </Hint>
    </PreviewControls>
  )
}
