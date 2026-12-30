import { TabsGuide, TabsPreview } from './TabsGuide'
import { SelectionPreview, SelectionGuide } from './SelectionGuide'
import { TrailGuide, TrailPreview } from './TrailGuide'
import { confirmAction } from '@kit/core/confirm-action'
import { Link } from '@tanstack/react-router'
import { ShimmerGuide, ShimmerPreview } from './ShimmerGuide'
import { TruncateGuide, TruncatePreview } from './TruncateGuide'
import { useState } from 'react'
import { Button } from '@kit/react/button'
import { Menu } from '@kit/react/menu'
import { Check, ChevronDown, Copy, Plus, Send, Trash2 } from 'lucide-react'
import { frameworks } from '../../lib/frameworks'
import { type Primitive, labels, primitiveExample } from '../../lib/primitives'
import { Code } from './Code'
import { Installation, Picker } from '../Install'
import { Title, Library, Pagination, Contents } from './Navigation'
import './primitives.css'

const previews = {
  tabs: TabsPreview,
  'selection-group': SelectionPreview,
  'turn-trail': TrailPreview,
  button: ButtonPreview,
  menu: MenuPreview,
  shimmer: ShimmerPreview,
  truncate: TruncatePreview,
}
const guides = {
  tabs: TabsGuide,
  'selection-group': SelectionGuide,
  'turn-trail': TrailGuide,
  button: ButtonGuide,
  menu: MenuGuide,
  shimmer: ShimmerGuide,
  truncate: TruncateGuide,
}
const descriptions = {
  tabs: 'Switch between related views in a horizontal or vertical tab list.',
  'selection-group': 'Show a floating group of actions when someone selects text.',
  'turn-trail':
    'Navigate a conversation by turn. Scroll the chat to follow your position, or select a mark to jump.',
  shimmer: 'Move a single highlight across text at a constant speed, whatever the length of the label.',
  truncate:
    'Fade overflowing text at the edges of a single line. Hover to scroll continuously or swipe to read at your own pace.',
  button: 'A button or link with four visual variants, five shapes and three sizes.',
  menu: 'A keyboard-accessible list of actions or choices anchored to a trigger.',
}
export function PrimitivePage({ name }: { name: Primitive }) {
  const Preview = previews[name]
  const Guide = guides[name]
  const [fw, set] = useState(frameworks[0])
  const [imports, example] = primitiveExample(name, fw)
  return (
    <main className="wrap docs">
      <Library />
      <article>
        <Title name={labels[name]} />
        <p className="lead">{descriptions[name]}</p>
        <div className="preview-options">
          <Picker fw={fw} set={set} />
        </div>
        <section className="example" aria-label={'Interactive ' + labels[name]}>
          <div className="primitive-demo">
            <Preview />
          </div>
        </section>
        <Installation fw={fw} component={name} />
        <h2 id="usage">Usage</h2>
        <Code filename={fw.filename} value={imports} />
        <Code filename={fw.filename} value={example} />
        <Guide />
        <Pagination name={labels[name]} />
      </article>
      <Contents name={labels[name]} />
    </main>
  )
}
export function ButtonPreview() {
  const [sent, set] = useState(false)
  return (
    <div className="samples button-sample">
      <Button onClick={() => set(!sent)}>
        {sent ? <Check size={16} /> : <Send size={16} />}
        {sent ? 'Sent' : 'Send'}
      </Button>
      <Button variant="secondary" shape="pill" href="#usage">
        Usage
      </Button>
      <Button variant="outline" shape="squircle" aria-label="New message" onClick={() => set(false)}>
        <Plus size={17} />
      </Button>
      <Button variant="ghost" href="#api-reference">
        API
      </Button>
    </div>
  )
}
function confirmDelete(node: HTMLButtonElement | null) {
  if (node) return confirmAction(node, { confirmText: 'Confirm delete' })
}
export function MenuPreview() {
  const [message, set] = useState('')
  return (
    <div className="menu-example">
      <Menu.Root>
        <Menu.Trigger variant="outline">
          Actions <ChevronDown size={16} />
        </Menu.Trigger>
        <Menu.Content>
          <Menu.Item onClick={() => set('Copy selected')}>
            <Menu.Icon>
              <Copy size={16} />
            </Menu.Icon>
            Copy
          </Menu.Item>
          <Menu.Item onClick={() => set('Duplicate selected')}>Duplicate</Menu.Item>
          <Menu.Separator />
          <Menu.Item intent="destructive" ref={confirmDelete} onClick={() => set('Delete confirmed')}>
            <Menu.Icon>
              <Trash2 size={16} />
            </Menu.Icon>
            Delete
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <span role="status">{message}</span>
    </div>
  )
}
function ButtonGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Use a button for an action and pass <code>href</code> for navigation. The link uses the same styles.
        In React, use <code>asChild</code> to style a router link.
      </p>
      <h3 id="variants">Variants</h3>
      <div className="primitive-demo samples">
        {(['primary', 'secondary', 'outline', 'ghost'] as const).map((variant) => (
          <Button key={variant} variant={variant} href="#api-reference">
            {variant}
          </Button>
        ))}
      </div>
      <h3 id="shapes">Shapes</h3>
      <div className="primitive-demo samples">
        {(['circle', 'squircle', 'square'] as const).map((shape) => (
          <Button key={shape} shape={shape} aria-label={shape + ' example'} href="#api-reference">
            <Plus size={16} />
          </Button>
        ))}
        <Button href="#api-reference">Rectangle</Button>
        <Button shape="pill" href="#api-reference">
          Pill
        </Button>
      </div>
      <h3 id="sizes">Sizes</h3>
      <div className="primitive-demo samples">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Button key={size} size={size} variant="secondary" href="#api-reference">
            {size}
          </Button>
        ))}
      </div>
      <ButtonReference />
    </>
  )
}
function ButtonReference() {
  return (
    <>
      <h2 id="api-reference">API Reference</h2>
      <p>
        <code>variant</code> defaults to <code>primary</code>. The other options are <code>secondary</code>,{' '}
        <code>outline</code> and <code>ghost</code>. The outline border matches the secondary background.
      </p>
      <p>
        <code>shape</code> defaults to <code>rectangle</code>. Use <code>pill</code> for rounded ends or{' '}
        <code>circle</code>, <code>squircle</code> and <code>square</code> for equal sides. Square shares the
        rectangle’s 8px radius. Squircle uses <code>corner-shape: squircle</code> with a rounded fallback.
      </p>
      <p>
        <code>size</code> sets the height. Choose <code>sm</code> (30px), <code>md</code> (36px, default) or{' '}
        <code>lg</code> (44px).
      </p>
      <p>
        Buttons default to <code>type="button"</code>. Use <code>submit</code> for forms. Use{' '}
        <code>buttonVariants()</code> to apply the same classes to another element.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Give icon buttons an <code>aria-label</code> or a Lit <code>label</code>. Use <code>disabled</code> to
        prevent activation. Keep the offset focus ring visible.
      </p>
    </>
  )
}
function MenuGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place one trigger and one content panel inside each root. Add items in reading order. The panel opens
        above or below the trigger according to available space. The trigger uses{' '}
        <Link to="/docs/button">Button</Link> and accepts its <code>variant</code>, <code>size</code> and{' '}
        <code>shape</code> options.
      </p>
      <h2 id="api-reference">API Reference</h2>
      <p>
        <code>Menu.Root</code> connects <code>Menu.Trigger</code> to <code>Menu.Content</code>. Set{' '}
        <code>side="top"</code> on the content to prefer the space above the trigger.
      </p>
      <p>
        Use <code>Menu.Item</code> for actions, <code>Menu.RadioItem</code> with <code>checked</code> for a
        single choice and <code>Menu.Separator</code> between groups. Set <code>disabled</code> on unavailable
        actions.
      </p>
      <p>
        Place artwork inside <code>Menu.Icon</code> or use a direct SVG. The menu reserves a column only when
        an item has an icon.
      </p>
      <p>
        Use <code>intent="destructive"</code> for destructive actions. The demo also uses{' '}
        <Link to="/docs/confirm-action">Confirm Action</Link> to require a second click on Delete.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Label the trigger. Open with Enter, Space or an arrow key. Use Up, Down, Home, End or the first letter
        of an item to move. Escape closes the menu and restores trigger focus.
      </p>
    </>
  )
}
