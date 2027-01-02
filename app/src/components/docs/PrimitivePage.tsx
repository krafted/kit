import { FieldGuide, FieldPreview } from './FieldGuide'
import { DialogPreview, AccordionPreview, DialogGuide, AccordionGuide } from './PanelGuides'
import { exampleFilename } from '../../lib/snippets'
import { projects } from '../../lib/examples/projects'
import { ApiReference } from './components/api/ApiReference'
import { Example, ExampleFramework } from './examples/Example'
import { SuggestionPreview, SuggestionGuide } from './SuggestionGuide'
import { LightboxPreview, LightboxGuide } from './LightboxGuide'
import { HighlightPreview, HighlightGuide } from './HighlightGuide'
import { SliderPreview, SliderGuide } from './SliderGuide'
import { TogglePreview, ToggleGuide } from './ToggleGuide'
import { QueueGuide, QueuePreview } from './QueueGuide'
import { SegmentedPreview, SegmentedGuide } from './SegmentedGuide'
import { KbdPreview, KbdGuide } from './KbdGuide'
import { ToolbarPreview, ToolbarGuide } from './ToolbarGuide'
import { PopoverPreview, PopoverGuide } from './PopoverGuide'
import { TooltipPreview, TooltipGuide } from './TooltipGuide'
import { QuestionnairePreview, QuestionnaireGuide } from './QuestionnaireGuide'
import { ContextPreview, ContextGuide } from './ContextGuide'
import { GlassPreview, GlassGuide } from './GlassGuide'
import { CommandGuide, CommandPreview, BadgeGuide, BadgePreview } from './CommandGuide'
import { PreviewControls, Choice } from './PreviewControls'
import { TabsGuide, TabsPreview } from './TabsGuide'
import { SelectionPreview, SelectionGuide } from './SelectionGuide'
import { TrailGuide, TrailPreview } from './TrailGuide'
import { confirmAction } from '@kit/core/confirm-action'
import { Link } from '@tanstack/react-router'
import { CrossfadeGuide, CrossfadePreview } from './CrossfadeGuide'
import { ShimmerGuide, ShimmerPreview } from './ShimmerGuide'
import { TableGuide, TablePreview } from './TableGuide'
import { TruncateGuide, TruncatePreview } from './TruncateGuide'
import { useState } from 'react'
import { Button } from '@kit/react/button'
import { Menu } from '@kit/react/menu'
import { Check, ChevronDown, Copy, Plus, Send, Trash2 } from 'lucide-react'
import { useFramework } from '../../lib/preferences'
import { type Primitive, labels, primitiveExample } from '../../lib/primitives'
import { DemoSource } from './DemoSource'
import { Code } from './Code'
import { Installation } from '../Install'
import { Title, Library, Pagination, Contents } from './Navigation'
import './primitives.css'

const previews = {
  'context-menu': ContextPreview,
  command: CommandPreview,
  'segmented-control': SegmentedPreview,
  kbd: KbdPreview,
  field: FieldPreview,
  accordion: AccordionPreview,
  dialog: DialogPreview,
  toolbar: ToolbarPreview,
  popover: PopoverPreview,
  tooltip: TooltipPreview,
  'suggestion-menu': SuggestionPreview,
  lightbox: LightboxPreview,
  highlight: HighlightPreview,
  slider: SliderPreview,
  toggle: TogglePreview,
  queue: QueuePreview,
  questionnaire: QuestionnairePreview,
  glass: GlassPreview,
  badge: BadgePreview,
  tabs: TabsPreview,
  'selection-group': SelectionPreview,
  'turn-trail': TrailPreview,
  button: ButtonPreview,
  menu: MenuPreview,
  crossfade: CrossfadePreview,
  shimmer: ShimmerPreview,
  table: TablePreview,
  truncate: TruncatePreview,
}
const guides = {
  'context-menu': ContextGuide,
  command: CommandGuide,
  'segmented-control': SegmentedGuide,
  kbd: KbdGuide,
  field: FieldGuide,
  accordion: AccordionGuide,
  dialog: DialogGuide,
  toolbar: ToolbarGuide,
  popover: PopoverGuide,
  tooltip: TooltipGuide,
  'suggestion-menu': SuggestionGuide,
  lightbox: LightboxGuide,
  highlight: HighlightGuide,
  slider: SliderGuide,
  toggle: ToggleGuide,
  queue: QueueGuide,
  questionnaire: QuestionnaireGuide,
  glass: GlassGuide,
  badge: BadgeGuide,
  tabs: TabsGuide,
  'selection-group': SelectionGuide,
  'turn-trail': TrailGuide,
  button: ButtonGuide,
  menu: MenuGuide,
  crossfade: CrossfadeGuide,
  shimmer: ShimmerGuide,
  table: TableGuide,
  truncate: TruncateGuide,
}
const descriptions = {
  'context-menu': 'Right-click or long-press to open actions at the pointer.',
  glass: 'Layer content over a translucent surface that refracts the background.',
  'suggestion-menu': 'Insert context, commands and skills as inline tokens.',
  slider: 'Scrub through playback or adjust a value with a glass thumb and optional stops.',
  toggle: 'Switch a setting on or off with a tap, a drag or the Space key.',
  highlight: 'Emphasize the characters that match a search query.',
  lightbox: 'Open images and videos in a gallery with zoom, pan and thumbnail navigation.',
  queue: 'Reorder pending messages and preview attached files and images.',
  questionnaire: 'Collect answers one question at a time with choices, shortcuts and freeform responses.',
  'segmented-control': 'Choose one of several related options in a compact horizontal group.',
  command: 'Find and run actions with keyboard navigation, fuzzy search and nested menus.',
  kbd: 'Display a keyboard shortcut with a separate keycap for each key.',
  field: 'Style native form controls and keep browser validation, keyboard behavior and form submission.',
  accordion: 'Reveal related sections one at a time or keep several open.',
  dialog: 'Open a focused task in a modal that becomes a bottom sheet on small screens.',
  toolbar: 'Group related controls in a floating or inline toolbar.',
  popover: 'Open a glass panel anchored to a button, with room for details or actions.',
  tooltip: 'Show a glass label on hover, keyboard focus or a swipe across a control.',
  badge: 'Show a count, status or short label next to content.',
  tabs: 'Switch between related views in a horizontal or vertical tab list.',
  'selection-group': 'Show a floating group of actions when someone selects text.',
  'turn-trail':
    'Navigate a conversation by turn. Scroll the chat to follow your position, or select a mark to jump.',
  crossfade: 'Fade between text values when a label changes.',
  table: 'Compare data in rows and columns with a highlight that follows your pointer.',
  shimmer: 'Move a single highlight across text at a constant speed, whatever the length of the label.',
  truncate: 'Keep text on one line with a scrolling fade or a static ellipsis.',
  button: 'A button or link with five visual variants, five shapes and three sizes.',
  menu: 'A keyboard-accessible list of actions or choices anchored to a trigger.',
}
export function PrimitivePage({ name }: { name: Primitive }) {
  const Preview = previews[name]
  const Guide = guides[name]
  const [fw] = useFramework()
  const [imports, example] = primitiveExample(name, fw)
  return (
    <main className="wrap docs">
      <Library />
      <ExampleFramework value={fw.id}>
        <article>
          <Title name={labels[name]} />
          <p className="lead">{descriptions[name]}</p>
          <section className="example" aria-label={labels[name] + ' preview'}>
            <DemoSource name={name} key={name}>
              <div className="primitive-demo">
                <Preview />
              </div>
            </DemoSource>
          </section>
          <Installation fw={fw} component={name} />
          <h2 id="usage">Usage</h2>
          <Code filename={exampleFilename(name, fw)} value={imports} />
          <Code filename={exampleFilename(name, fw)} value={example} />
          <Guide />
          <Pagination name={labels[name]} />
        </article>
      </ExampleFramework>
      <Contents name={labels[name]} />
    </main>
  )
}
const variants = ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const
const shapes = ['rectangle', 'pill', 'circle', 'squircle', 'square'] as const
const sizes = ['sm', 'md', 'lg'] as const

function OverlayBackground({ material }: { material: string }) {
  return material === 'glass' ? <img src="/gallery/hills.jpg" alt="" /> : null
}

export function ButtonPreview() {
  const [material, setMaterial] = useState<'flat' | 'glass'>('flat')
  const [variant, setVariant] = useState<(typeof variants)[number]>('primary')
  const [shape, setShape] = useState<(typeof shapes)[number]>('rectangle')
  const [size, setSize] = useState<(typeof sizes)[number]>('md')
  const [state, setState] = useState('enabled')
  const [sent, set] = useState(false)
  const { label, Icon } = sent ? { label: 'Sent', Icon: Check } : { label: 'Send', Icon: Send }
  return (
    <div className="control-sample">
      <div className="samples button-scene">
        <OverlayBackground material={material} />
        <Example>
          <Button
            material={material}
            variant={variant}
            shape={shape}
            size={size}
            disabled={state === 'disabled'}
            loading={state === 'loading'}
            aria-label={label}
            onClick={() => set(!sent)}
          >
            <Icon size={16} aria-hidden />
            {['rectangle', 'pill'].includes(shape) && label}
          </Button>
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Variant" options={variants} value={variant} change={setVariant} />
        <Choice label="Material" options={['flat', 'glass'] as const} value={material} change={setMaterial} />
        <Choice label="Shape" options={shapes} value={shape} change={setShape} />
        <Choice label="Size" options={sizes} value={size} change={setSize} />
        <Choice label="State" options={['enabled', 'disabled', 'loading']} value={state} change={setState} />
      </PreviewControls>
    </div>
  )
}
function confirmDelete(node: HTMLButtonElement | null) {
  if (node) return confirmAction(node, { confirmText: 'Confirm delete' })
}
export function MenuPreview() {
  const [length, setLength] = useState<'short' | 'long'>('short')
  return (
    <div className="control-sample">
      <div className="samples">
        <ExampleMenu key={length} length={length} />
      </div>
      <PreviewControls>
        <Choice label="List" options={['short', 'long'] as const} value={length} change={setLength} />
      </PreviewControls>
    </div>
  )
}

function ExampleMenu({ length }: { length: 'short' | 'long' }) {
  const long = length === 'long'
  const [message, set] = useState('')
  return (
    <div className="menu-example">
      <Example>
        <Menu.Root>
          <Menu.Trigger variant="outline">
            {long ? 'Projects' : 'Actions'} <ChevronDown size={16} />
          </Menu.Trigger>
          <Menu.Content data-length={length}>
            {long ? (
              projects.map((project) => (
                <Menu.Item key={project} onClick={() => set(project + ' selected')}>
                  {project}
                </Menu.Item>
              ))
            ) : (
              <>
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
              </>
            )}
          </Menu.Content>
        </Menu.Root>
      </Example>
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
        {variants.map((variant) => (
          <Example key={variant}>
            <Button key={variant} variant={variant} href="#api-reference">
              {variant}
            </Button>
          </Example>
        ))}
      </div>
      <h3 id="shapes">Shapes</h3>
      <div className="primitive-demo samples">
        {(['circle', 'squircle', 'square'] as const).map((shape) => (
          <Example key={shape}>
            <Button key={shape} shape={shape} aria-label={shape + ' example'} href="#api-reference">
              <Plus size={16} />
            </Button>
          </Example>
        ))}
        <Example>
          <Button href="#api-reference">Rectangle</Button>
        </Example>
        <Example>
          <Button shape="pill" href="#api-reference">
            Pill
          </Button>
        </Example>
      </div>
      <h3 id="sizes">Sizes</h3>
      <div className="primitive-demo samples">
        {sizes.map((size) => (
          <Example key={size}>
            <Button key={size} size={size} variant="secondary" href="#api-reference">
              {size}
            </Button>
          </Example>
        ))}
      </div>
      <ButtonReference />
    </>
  )
}
function ButtonReference() {
  return (
    <>
      <h3>Overlay controls</h3>
      <p>
        Use <code>material="glass"</code> for a standalone button over a photo or video. For a group of
        controls, put flat ghost buttons inside one glass <Link to="/docs/toolbar">Toolbar</Link>. Keep
        buttons in page content flat.
      </p>
      <ApiReference component="button" />
      <p>
        <code>variant</code> defaults to <code>primary</code>. The other options are <code>secondary</code>,{' '}
        <code>outline</code>, <code>ghost</code> and <code>destructive</code>. The outline border matches the
        secondary background.
      </p>
      <p>
        <code>shape</code> defaults to <code>rectangle</code>. Use <code>pill</code> for rounded ends or{' '}
        <code>circle</code>, <code>squircle</code> and <code>square</code> for equal sides. Square shares the
        rectangle’s 8px radius. Squircle uses <code>corner-shape: squircle</code> with a rounded fallback.
      </p>
      <p>
        <code>size</code> sets height and font size together. Choose <code>sm</code> (30px with 12px text),{' '}
        <code>md</code> (36px with 14px text, the default) or <code>lg</code> (44px with 16px text).
      </p>
      <p>
        Use <code>destructive</code> for actions like deleting a project. Set <code>loading</code> while an
        action is pending to prevent repeat activation. A centered spinner replaces the visible content while
        preserving the button’s size and accessible name.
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
        centered over the trigger. Press and drag to an enabled item, then release to select it in one
        gesture. The trigger uses <Link to="/docs/button">Button</Link> and accepts its <code>variant</code>,{' '}
        <code>size</code> and <code>shape</code> options.
      </p>
      <ApiReference component="menu" />
      <p>
        On touch, slide through the items and lift to choose, or release outside to cancel. In long menus,
        swipe to scroll or hold briefly before sliding to select. Move closer to either edge to speed up
        scrolling. The rows scroll inside a fixed glass panel and fade at the edges. Set{' '}
        <code>--menu-height</code> to limit the panel height.
      </p>
      <p>
        <code>Menu.Root</code> connects <code>Menu.Trigger</code> to <code>Menu.Content</code>. Set{' '}
        <code>side</code> to <code>top</code> or <code>bottom</code> to prefer an edge instead of the default{' '}
        <code>center</code>.
      </p>
      <p>
        Use <code>Menu.Item</code> for actions, <code>Menu.RadioItem</code> with <code>checked</code> for a
        single choice and <code>Menu.Separator</code> between groups. Set <code>disabled</code> on unavailable
        actions.
      </p>
      <p>
        Place artwork inside <code>Menu.Icon</code> or use a direct SVG. The menu reserves a column only when
        an item has an icon. Dividers align with the first icon or the text in a text-only menu.
      </p>
      <p>
        Use <code>intent="destructive"</code> for destructive actions. The demo also uses{' '}
        <Link to="/docs/confirm-action">Confirm action</Link> to require a second click on Delete.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Label the trigger. Open with Enter, Space or an arrow key. Use Up, Down, Home, End or the first letter
        of an item to move. Escape closes the menu and restores trigger focus.
      </p>
    </>
  )
}
